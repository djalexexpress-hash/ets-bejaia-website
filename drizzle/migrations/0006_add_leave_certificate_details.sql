ALTER TABLE public.employee_requests
  ADD COLUMN leave_document_number text,
  ADD COLUMN leave_employee_name text,
  ADD COLUMN leave_employee_number text,
  ADD COLUMN leave_job_title text,
  ADD COLUMN leave_department text,
  ADD COLUMN leave_type text,
  ADD COLUMN leave_return_date date,
  ADD COLUMN leave_approved_at timestamp with time zone;

COMMENT ON COLUMN public.employee_requests.leave_document_number IS 'Official leave certificate number entered by HR.';
COMMENT ON COLUMN public.employee_requests.leave_employee_name IS 'Employee name for the official leave certificate, entered by HR per request; not a member profile field.';
COMMENT ON COLUMN public.employee_requests.leave_employee_number IS 'Employee registration number for the official leave certificate, entered by HR per request.';
COMMENT ON COLUMN public.employee_requests.leave_job_title IS 'Job title for the official leave certificate, entered by HR per request.';
COMMENT ON COLUMN public.employee_requests.leave_department IS 'Department for the official leave certificate, entered by HR per request.';
COMMENT ON COLUMN public.employee_requests.leave_type IS 'Official leave type: annual, sick, exceptional, or other.';
COMMENT ON COLUMN public.employee_requests.leave_return_date IS 'First working day after the approved leave period.';
COMMENT ON COLUMN public.employee_requests.leave_approved_at IS 'Approval timestamp printed on the official leave certificate.';