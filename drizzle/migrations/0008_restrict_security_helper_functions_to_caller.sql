CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT auth.uid()) = _user_id, false)
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = _user_id
        AND role = _role
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT auth.uid()) = _user_id, false)
    AND (
      EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = 'super_admin'
      )
      OR EXISTS (
        SELECT 1
        FROM public.role_permissions rp
        JOIN public.roles r ON r.id = rp.role_id
        WHERE rp.permission_key = _permission
          AND (
            r.key IN (
              SELECT ur.role::text
              FROM public.user_roles ur
              WHERE ur.user_id = _user_id
            )
            OR r.id IN (
              SELECT ucr.role_id
              FROM public.user_custom_roles ucr
              WHERE ucr.user_id = _user_id
            )
          )
      )
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_permission(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_permission(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_approved_member(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT auth.uid()) = _user_id, false)
    AND EXISTS (
      SELECT 1
      FROM public.member_accounts
      WHERE user_id = _user_id
        AND status = 'approved'
    );
$$;

REVOKE EXECUTE ON FUNCTION public.is_approved_member(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_member(uuid) TO authenticated, service_role;