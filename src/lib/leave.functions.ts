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
      .eq("user_id", context.userId)
      .maybeSingle();

    if (error || !request || !canDownloadLeaveDocument(request, context.userId)) {
      throw new Error("Ce document est réservé au membre dont le congé a été accepté.");
    }
    if (!request.start_date || !request.end_date) {
      throw new Error("La période de congé est incomplète.");
    }

    const email = typeof context.claims.email === "string" ? context.claims.email : "Adresse e-mail indisponible";
    const { createLeaveDocument } = await import("@/lib/leave-document");
    const bytes = await createLeaveDocument({
      id: request.id,
      userId: request.user_id,
      email,
      startDate: request.start_date,
      endDate: request.end_date,
      approvedAt: request.updated_at,
    });

    return {
      fileName: `confirmation-conge-${request.start_date}.pdf`,
      contentBase64: bytesToBase64(bytes),
    };
  });
