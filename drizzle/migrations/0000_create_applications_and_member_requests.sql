CREATE TYPE public.app_role AS ENUM ('employee', 'hr');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.member_accounts (
  user_id uuid PRIMARY KEY,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.member_accounts TO authenticated;
GRANT ALL ON public.member_accounts TO service_role;
ALTER TABLE public.member_accounts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_approved_member(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.member_accounts
    WHERE user_id = _user_id AND status = 'approved'
  )
$$;
REVOKE EXECUTE ON FUNCTION public.is_approved_member(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_member(uuid) TO authenticated, service_role;

CREATE POLICY "Members can read their own account state and HR can read all"
ON public.member_accounts FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'hr'));
CREATE POLICY "HR can review member accounts"
ON public.member_accounts FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'hr'))
WITH CHECK (public.has_role(auth.uid(), 'hr'));

CREATE TABLE public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
  position_title text NOT NULL CHECK (char_length(position_title) BETWEEN 2 AND 160),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 2000),
  cv_path text NOT NULL UNIQUE CHECK (char_length(cv_path) <= 500),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'contacted', 'rejected')),
  reviewed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.job_applications TO authenticated;
GRANT ALL ON public.job_applications TO service_role;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HR can read job applications"
ON public.job_applications FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'hr'));
CREATE POLICY "HR can update job applications"
ON public.job_applications FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'hr'))
WITH CHECK (public.has_role(auth.uid(), 'hr'));

CREATE TABLE public.employee_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  request_type text NOT NULL CHECK (request_type IN ('work_certificate', 'leave')),
  details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 2000),
  start_date date,
  end_date date,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_review', 'approved', 'rejected')),
  admin_note text NOT NULL DEFAULT '' CHECK (char_length(admin_note) <= 2000),
  reviewed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (request_type = 'work_certificate' AND start_date IS NULL AND end_date IS NULL)
    OR (request_type = 'leave' AND start_date IS NOT NULL AND end_date IS NOT NULL AND end_date >= start_date)
  )
);
GRANT SELECT, INSERT, UPDATE ON public.employee_requests TO authenticated;
GRANT ALL ON public.employee_requests TO service_role;
ALTER TABLE public.employee_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees can read their own requests and HR can read all"
ON public.employee_requests FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'hr'));
CREATE POLICY "Approved employees can create their own requests"
ON public.employee_requests FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND public.is_approved_member(auth.uid())
  AND status = 'submitted'
  AND reviewed_by IS NULL
);
CREATE POLICY "HR can review employee requests"
ON public.employee_requests FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'hr'))
WITH CHECK (public.has_role(auth.uid(), 'hr'));

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER set_member_accounts_updated_at BEFORE UPDATE ON public.member_accounts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_job_applications_updated_at BEFORE UPDATE ON public.job_applications
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_employee_requests_updated_at BEFORE UPDATE ON public.employee_requests
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.member_accounts (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'employee') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created_member
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_member();

INSERT INTO public.member_accounts (user_id)
SELECT id FROM auth.users ON CONFLICT (user_id) DO NOTHING;
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'employee'::public.app_role FROM auth.users ON CONFLICT (user_id, role) DO NOTHING;

CREATE POLICY "HR can read private application CVs"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'job-cvs' AND public.has_role(auth.uid(), 'hr'));