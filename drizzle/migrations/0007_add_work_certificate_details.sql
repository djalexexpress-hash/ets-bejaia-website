ALTER TABLE public.employee_requests
  ADD COLUMN work_document_number text,
  ADD COLUMN work_employee_name_ar text,
  ADD COLUMN work_employee_name_fr text,
  ADD COLUMN work_birth_date date,
  ADD COLUMN work_birth_place text,
  ADD COLUMN work_hire_date date,
  ADD COLUMN work_job_title_ar text,
  ADD COLUMN work_job_title_fr text,
  ADD COLUMN work_social_security_number text,
  ADD COLUMN work_reason text,
  ADD COLUMN work_approved_at timestamp with time zone;

COMMENT ON COLUMN public.employee_requests.work_document_number IS 'Official work certificate number entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_employee_name_ar IS 'Arabic employee name for this work certificate only, entered by HR; not a member profile field.';
COMMENT ON COLUMN public.employee_requests.work_employee_name_fr IS 'Latin/French employee name for this work certificate only, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_birth_date IS 'Birth date printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_birth_place IS 'Birth place printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_hire_date IS 'Employment start date printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_job_title_ar IS 'Arabic job title printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_job_title_fr IS 'French/Latin job title printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_social_security_number IS 'Social security number printed on this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_reason IS 'Purpose of this work certificate, entered by HR.';
COMMENT ON COLUMN public.employee_requests.work_approved_at IS 'Approval timestamp printed on the official work certificate.';