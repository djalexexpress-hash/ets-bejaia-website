import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { salaryCertificateSchema } from "@/lib/certificate-schemas";
import { canDownloadSalaryDocument } from "@/lib/salary-document";

export const getApprovedSalaryDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: request, error } = await context.supabase.from("employee_requests")
      .select("id, user_id, request_type, status, salary_document")
      .eq("id", data.id).maybeSingle();
    if (error || !request) throw new Error("Document introuvable.");
    const reviewer = request.user_id !== context.userId && Boolean((await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "requests.review" })).data);
    if (!canDownloadSalaryDocument(request, context.userId, reviewer)) throw new Error("Ce document est réservé à son propriétaire et aux RH autorisés après acceptation.");
    const parsed = salaryCertificateSchema.extend({ approvedAt: z.string().datetime() }).safeParse(request.salary_document);
    if (!parsed.success) throw new Error("Les RH doivent compléter puis accepter à nouveau cette demande.");
    const [{ createSalaryDocument }, { loadDocumentFont }] = await Promise.all([
      import("@/lib/salary-document"), import("@/lib/document-assets.server"),
    ]);
    if (request.request_type !== "salary_certificate" && request.request_type !== "salary_advance") throw new Error("Type de document invalide.");
    const bytes = await createSalaryDocument({ ...parsed.data, requestType: request.request_type }, await loadDocumentFont());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
    return { fileName: `${request.request_type === "salary_certificate" ? "attestation-salaire" : "avance-salaire"}-${request.id.slice(0, 8)}.pdf`, contentBase64: btoa(binary) };
  });