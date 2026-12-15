DROP POLICY "Reviewers can review member accounts" ON public.member_accounts;
CREATE POLICY "Reviewers can review member accounts"
ON public.member_accounts
FOR UPDATE
TO authenticated
USING (
  public.has_permission((select auth.uid()), 'accounts.review')
  AND user_id <> (select auth.uid())
)
WITH CHECK (
  public.has_permission((select auth.uid()), 'accounts.review')
  AND user_id <> (select auth.uid())
);

DROP POLICY "Reviewers can review employee requests" ON public.employee_requests;
CREATE POLICY "Reviewers can review employee requests"
ON public.employee_requests
FOR UPDATE
TO authenticated
USING (
  public.has_permission((select auth.uid()), 'requests.review')
  AND user_id <> (select auth.uid())
)
WITH CHECK (
  public.has_permission((select auth.uid()), 'requests.review')
  AND user_id <> (select auth.uid())
);