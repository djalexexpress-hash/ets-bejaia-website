CREATE INDEX ON public.role_permissions (permission_key);
CREATE INDEX ON public.user_custom_roles (role_id);
DROP POLICY "Users can read their own custom roles" ON public.user_custom_roles;
CREATE POLICY "Users can read their own custom roles" ON public.user_custom_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);