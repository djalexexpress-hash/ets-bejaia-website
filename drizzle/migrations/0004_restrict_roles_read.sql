DROP POLICY "Signed-in users can read roles" ON public.roles;
CREATE POLICY "Super admins can read roles" ON public.roles FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'super_admin'::public.app_role)));
DROP POLICY "Signed-in users can read role permissions" ON public.role_permissions;
CREATE POLICY "Super admins can read role permissions" ON public.role_permissions FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'super_admin'::public.app_role)));