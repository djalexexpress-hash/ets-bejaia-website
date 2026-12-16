import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canDownloadWorkDocument } from "@/lib/work-document";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

export const getApprovedWorkDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: request, error } = await context.supabase
      .from("employee_requests")
      .select("id, user_id, request_type, status, updated_at, work_document_number, work_employee_name_ar, work_employee_name_fr, work_birth_date, work_birth_place, work_hire_date, work_job_title_ar, work_job_title_fr, work_social_security_number, work_reason, work_approved_at")
      .eq("id", data.id)
      .maybeSingle();

    if (error || !request) {
      throw new Error("Cette attestation de travail est introuvable.");
    }
    const isReviewer = request.user_id === context.userId
      ? false
      : Boolean((await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "requests.review" })).data);
    if (!canDownloadWorkDocument(request, context.userId, isReviewer)) {
      throw new Error("Ce document est réservé au salarié concerné et aux RH autorisés.");
    }
    if (!request.work_document_number || !request.work_employee_name_ar || !request.work_employee_name_fr || !request.work_birth_date || !request.work_birth_place || !request.work_hire_date || !request.work_job_title_ar || !request.work_job_title_fr || !request.work_social_security_number || !request.work_reason) {
      throw new Error("Les informations de l’attestation de travail sont incomplètes.");
    }

    const [{ createWorkDocument }, { loadOfficialDocumentAssets }] = await Promise.all([
      import("@/lib/work-document"),
      import("@/lib/document-assets.server"),
    ]);
    const assets = await loadOfficialDocumentAssets("work");
    const bytes = await createWorkDocument({
      id: request.id,
      documentNumber: request.work_document_number,
      employeeNameAr: request.work_employee_name_ar,
      employeeNameFr: request.work_employee_name_fr,
      birthDate: request.work_birth_date,
      birthPlace: request.work_birth_place,
      hireDate: request.work_hire_date,
      jobTitleAr: request.work_job_title_ar,
      jobTitleFr: request.work_job_title_fr,
      socialSecurityNumber: request.work_social_security_number,
      reason: request.work_reason,
      approvedAt: request.work_approved_at ?? request.updated_at,
    }, assets);

    return {
      fileName: `attestation-travail-${request.id.slice(0, 8)}.pdf`,
      contentBase64: bytesToBase64(bytes),
    };
  });
