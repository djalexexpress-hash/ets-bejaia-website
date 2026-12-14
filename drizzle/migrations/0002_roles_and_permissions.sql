CREATE TABLE public.permissions (key text PRIMARY KEY, label_fr text NOT NULL, label_ar text NOT NULL, sort int NOT NULL DEFAULT 0);
INSERT INTO public.permissions VALUES
 ('hr.workspace','Ouvrir l’espace RH','فتح فضاء الموارد البشرية',1),
 ('accounts.review','Valider les comptes membres','قبول حسابات الأعضاء',2),
 ('applications.review','Traiter les candidatures et CV','معالجة الترشحات والسير الذاتية',3),
 ('requests.review','Traiter les demandes des employés','معالجة طلبات الموظفين',4);

CREATE TABLE public.roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 key text NOT NULL UNIQUE,
 name text NOT NULL,
 description text NOT NULL DEFAULT '',
 is_system boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now());
INSERT INTO public.roles (key,name,description,is_system) VALUES
 ('employee','Employé','Membre du personnel',true),
 ('hr','RH','Ressources humaines',true);

CREATE TABLE public.role_permissions (
 role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
 permission_key text NOT NULL REFERENCES public.permissions(key) ON DELETE CASCADE,
 PRIMARY KEY (role_id, permission_key));
INSERT INTO public.role_permissions SELECT r.id, p.key FROM public.roles r CROSS JOIN public.permissions p WHERE r.key='hr';

CREATE TABLE public.user_custom_roles (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, role_id));

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_custom_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users can read permissions" ON public.permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in users can read roles" ON public.roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in users can read role permissions" ON public.role_permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can read their own custom roles" ON public.user_custom_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role='super_admin')
 OR EXISTS (
   SELECT 1 FROM public.role_permissions rp JOIN public.roles r ON r.id=rp.role_id
   WHERE rp.permission_key=_permission AND (
     r.key IN (SELECT ur.role::text FROM public.user_roles ur WHERE ur.user_id=_user_id)
     OR r.id IN (SELECT ucr.role_id FROM public.user_custom_roles ucr WHERE ucr.user_id=_user_id)));
$$;

DROP POLICY "Employees can read their own requests and HR can read all" ON public.employee_requests;
CREATE POLICY "Employees read own requests, reviewers read all" ON public.employee_requests FOR SELECT TO authenticated USING (auth.uid()=user_id OR public.has_permission(auth.uid(),'hr.workspace'));
DROP POLICY "HR can review employee requests" ON public.employee_requests;
CREATE POLICY "Reviewers can review employee requests" ON public.employee_requests FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(),'requests.review')) WITH CHECK (public.has_permission(auth.uid(),'requests.review'));
DROP POLICY "HR can read job applications" ON public.job_applications;
CREATE POLICY "Reviewers can read job applications" ON public.job_applications FOR SELECT TO authenticated USING (public.has_permission(auth.uid(),'hr.workspace'));
DROP POLICY "HR can update job applications" ON public.job_applications;
CREATE POLICY "Reviewers can update job applications" ON public.job_applications FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(),'applications.review')) WITH CHECK (public.has_permission(auth.uid(),'applications.review'));
DROP POLICY "HR can review member accounts" ON public.member_accounts;
CREATE POLICY "Reviewers can review member accounts" ON public.member_accounts FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(),'accounts.review')) WITH CHECK (public.has_permission(auth.uid(),'accounts.review'));
DROP POLICY "Members can read their own account state and HR can read all" ON public.member_accounts;
CREATE POLICY "Members read own account, reviewers read all" ON public.member_accounts FOR SELECT TO authenticated USING (auth.uid()=user_id OR public.has_permission(auth.uid(),'hr.workspace'));
DROP POLICY "HR can read private application CVs" ON storage.objects;
CREATE POLICY "Reviewers can read private application CVs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='job-cvs' AND public.has_permission(auth.uid(),'applications.review'));