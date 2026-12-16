import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canDownloadLeaveDocument } from "@/lib/leave-document";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

export const getApprovedLeaveDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: request, error } = await context.supabase
      .from("employee_requests")
      .select("id, user_id, request_type, status, start_date, end_date, updated_at, admin_note, leave_document_number, leave_employee_name, leave_employee_number, leave_job_title, leave_department, leave_type, leave_return_date, leave_approved_at")
      .eq("id", data.id)
      .maybeSingle();

    if (error || !request) {
      throw new Error("Cette attestation de congé est introuvable.");
    }
    const isReviewer = request.user_id === context.userId
      ? false
      : Boolean((await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "requests.review" })).data);
    if (!canDownloadLeaveDocument(request, context.userId, isReviewer)) {
      throw new Error("Ce document est réservé au salarié concerné et aux RH autorisés.");
    }
    if (!request.start_date || !request.end_date) {
      throw new Error("La période de congé est incomplète.");
    }
    if (!request.leave_document_number || !request.leave_employee_name || !request.leave_employee_number || !request.leave_job_title || !request.leave_department || !request.leave_type || !request.leave_return_date) {
      throw new Error("Les informations de l’attestation de congé sont incomplètes.");
    }

    const [{ createLeaveDocument }, { loadOfficialDocumentAssets }] = await Promise.all([
      import("@/lib/leave-document"),
      import("@/lib/document-assets.server"),
    ]);
    const assets = await loadOfficialDocumentAssets("leave");
    const bytes = await createLeaveDocument({
      id: request.id,
      documentNumber: request.leave_document_number,
      employeeName: request.leave_employee_name,
      employeeNumber: request.leave_employee_number,
      jobTitle: request.leave_job_title,
      department: request.leave_department,
      leaveType: request.leave_type as "annual" | "sick" | "exceptional" | "other",
      returnDate: request.leave_return_date,
      startDate: request.start_date,
      endDate: request.end_date,
      approvedAt: request.leave_approved_at ?? request.updated_at,
      notes: request.admin_note,
    }, assets);

    return {
      fileName: `attestation-conge-${request.start_date}.pdf`,
      contentBase64: bytesToBase64(bytes),
    };
  });
