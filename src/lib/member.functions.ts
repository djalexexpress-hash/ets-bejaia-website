import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { confirmEmailOnApproval } from "@/lib/account-approval";
import { isIndependentReview } from "@/lib/review-rules";
import { isLeaveReturnDateValid, leaveCertificateSchema, workCertificateSchema, salaryCertificateSchema } from "@/lib/certificate-schemas";
import type { Database } from "@/integrations/supabase/types";
import {
  APPLICATION_STATUSES,
  REQUEST_STATUSES,
  employeeRequestSchema,
  jobApplicationFieldsSchema,
  validatePdfFile,
} from "@/lib/request-schemas";

function requiredFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

export const submitJobApplication = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    if (!(data instanceof FormData)) throw new Error("Formulaire invalide.");
    return data;
  })
  .handler(async ({ data }) => {
    if (requiredFormString(data, "website")) {
      throw new Error("L’envoi n’a pas pu être validé.");
    }

    const fields = jobApplicationFieldsSchema.parse({
      fullName: requiredFormString(data, "fullName"),
      email: requiredFormString(data, "email"),
      phone: requiredFormString(data, "phone"),
      positionTitle: requiredFormString(data, "positionTitle"),
      message: requiredFormString(data, "message"),
    });
    const cv = data.get("cv");
    if (!(cv instanceof File)) throw new Error("Le CV au format PDF est obligatoire.");
    const fileError = validatePdfFile(cv);
    if (fileError) throw new Error(fileError);

    const signature = new Uint8Array(await cv.slice(0, 5).arrayBuffer());
    if (String.fromCharCode(...signature) !== "%PDF-") {
      throw new Error("Le contenu du fichier n’est pas un PDF valide.");
    }

    const cvPath = `applications/${crypto.randomUUID()}.pdf`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: uploadError } = await supabaseAdmin.storage
      .from("job-cvs")
      .upload(cvPath, cv, { contentType: "application/pdf", upsert: false });
    if (uploadError) {
      console.error("CV upload failed", uploadError.message);
      throw new Error("Le CV n’a pas pu être enregistré. Veuillez réessayer.");
    }

    const { data: application, error: insertError } = await supabaseAdmin
      .from("job_applications")
      .insert({
        full_name: fields.fullName,
        email: fields.email.toLowerCase(),
        phone: fields.phone,
        position_title: fields.positionTitle,
        message: fields.message,
        cv_path: cvPath,
      })
      .select("id")
      .single();

    if (insertError) {
      await supabaseAdmin.storage.from("job-cvs").remove([cvPath]);
      console.error("Application insert failed", insertError.message);
      throw new Error("La candidature n’a pas pu être enregistrée. Veuillez réessayer.");
    }

    return { id: application.id };
  });

export const getMemberWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [accountResult, requestsResult, hrResult, superResult] = await Promise.all([
      context.supabase
        .from("member_accounts")
        .select("status")
        .eq("user_id", context.userId)
        .maybeSingle(),
      context.supabase
        .from("employee_requests")
        .select("id, request_type, details, start_date, end_date, status, admin_note, created_at")
        .eq("user_id", context.userId)
        .order("created_at", { ascending: false }),
      context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "hr.workspace" }),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "super_admin" }),
    ]);

    if (accountResult.error || requestsResult.error || hrResult.error) {
      throw new Error("Impossible de charger votre espace pour le moment.");
    }

    return {
      accountStatus: accountResult.data?.status ?? "pending",
      isHr: Boolean(hrResult.data),
      isSuperAdmin: Boolean(superResult.data),
      requests: requestsResult.data ?? [],
    };
  });

export const createEmployeeRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => employeeRequestSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: approved, error: approvalError } = await context.supabase.rpc(
      "is_approved_member",
      { _user_id: context.userId },
    );
    if (approvalError || !approved) {
      throw new Error("Votre compte doit être validé par les ressources humaines.");
    }

    const { data: request, error } = await context.supabase
      .from("employee_requests")
      .insert({
        user_id: context.userId,
        request_type: data.requestType,
        details: data.details,
        start_date: data.requestType === "leave" ? data.startDate! : null,
        end_date: data.requestType === "leave" ? data.endDate! : null,
      })
      .select("id")
      .single();

    if (error) throw new Error("La demande n’a pas pu être envoyée.");
    return { id: request.id };
  });

export const getHrWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isHr } = await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "hr.workspace" });
    if (!isHr) throw new Error("Vous n’avez pas la permission pour cette action.");

    const [accountsResult, applicationsResult, requestsResult] = await Promise.all([
      context.supabase
        .from("member_accounts")
        .select("user_id, status, created_at")
        .order("created_at", { ascending: false }),
      context.supabase
        .from("job_applications")
        .select("id, full_name, email, phone, position_title, message, cv_path, status, created_at")
        .order("created_at", { ascending: false }),
      context.supabase
        .from("employee_requests")
        .select("id, user_id, request_type, details, start_date, end_date, status, admin_note, created_at, leave_document_number, leave_employee_name, leave_employee_number, leave_job_title, leave_department, leave_type, leave_return_date, work_document_number, work_employee_name_ar, work_employee_name_fr, work_birth_date, work_birth_place, work_hire_date, work_job_title_ar, work_job_title_fr, work_social_security_number, work_reason, salary_document")
        .order("created_at", { ascending: false }),
    ]);
    if (accountsResult.error || applicationsResult.error || requestsResult.error) {
      throw new Error("Impossible de charger l’espace RH.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: authUsers, error: usersError } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (usersError) throw new Error("Impossible de charger les adresses des membres.");
    const emails = new Map(authUsers.users.map((user) => [user.id, user.email ?? "Email indisponible"]));

    return {
      accounts: (accountsResult.data ?? []).map((account) => ({
        ...account,
        email: emails.get(account.user_id) ?? "Email indisponible",
      })),
      applications: applicationsResult.data ?? [],
      requests: (requestsResult.data ?? []).map((request) => ({
        ...request,
        email: emails.get(request.user_id) ?? "Email indisponible",
      })),
    };
  });

export const reviewMemberAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    userId: z.string().uuid(),
    status: z.enum(["approved", "rejected"]),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isHr } = await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "accounts.review" });
    if (!isHr) throw new Error("Vous n’avez pas la permission pour cette action.");
    if (!isIndependentReview(context.userId, data.userId)) {
      throw new Error("Vous ne pouvez pas valider votre propre compte.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await confirmEmailOnApproval(supabaseAdmin, data.userId, data.status);
    const { error } = await context.supabase
      .from("member_accounts")
      .update({ status: data.status, reviewed_by: context.userId, reviewed_at: new Date().toISOString() })
      .eq("user_id", data.userId);
    if (error) throw new Error("Le compte n’a pas pu être mis à jour.");
    return { ok: true };
  });

export const reviewEmployeeRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    id: z.string().uuid(),
    status: z.enum(REQUEST_STATUSES.filter((status) => status !== "submitted") as ["in_review", "approved", "rejected"]),
    adminNote: z.string().trim().max(2000).default(""),
    leaveCertificate: leaveCertificateSchema.optional(),
    workCertificate: workCertificateSchema.optional(),
    salaryCertificate: salaryCertificateSchema.optional(),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isHr } = await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "requests.review" });
    if (!isHr) throw new Error("Vous n’avez pas la permission pour cette action.");
    const { data: request, error: requestError } = await context.supabase
      .from("employee_requests")
      .select("user_id, request_type, end_date")
      .eq("id", data.id)
      .single();
    if (requestError) throw new Error("Demande introuvable.");
    if (!isIndependentReview(context.userId, request.user_id)) {
      throw new Error("Vous ne pouvez pas traiter votre propre demande.");
    }
    const update: Database["public"]["Tables"]["employee_requests"]["Update"] = {
      status: data.status,
      admin_note: data.adminNote,
      reviewed_by: context.userId,
    };
    if (data.status === "approved" && request.request_type === "leave") {
      if (!data.leaveCertificate) throw new Error("Renseignez les informations de l’attestation de congé avant d’accepter.");
      if (!request.end_date || !isLeaveReturnDateValid(request.end_date, data.leaveCertificate.returnDate)) {
        throw new Error("La date de reprise doit être postérieure au dernier jour de congé.");
      }
      Object.assign(update, {
        leave_document_number: data.leaveCertificate.documentNumber,
        leave_employee_name: data.leaveCertificate.employeeName,
        leave_employee_number: data.leaveCertificate.employeeNumber,
        leave_job_title: data.leaveCertificate.jobTitle,
        leave_department: data.leaveCertificate.department,
        leave_type: data.leaveCertificate.leaveType,
        leave_return_date: data.leaveCertificate.returnDate,
        leave_approved_at: new Date().toISOString(),
      });
    }
    if (data.status === "approved" && request.request_type === "work_certificate") {
      if (!data.workCertificate) throw new Error("Renseignez les informations de l’attestation de travail avant d’accepter.");
      Object.assign(update, {
        work_document_number: data.workCertificate.documentNumber,
        work_employee_name_ar: data.workCertificate.employeeNameAr,
        work_employee_name_fr: data.workCertificate.employeeNameFr,
        work_birth_date: data.workCertificate.birthDate,
        work_birth_place: data.workCertificate.birthPlace,
        work_hire_date: data.workCertificate.hireDate,
        work_job_title_ar: data.workCertificate.jobTitleAr,
        work_job_title_fr: data.workCertificate.jobTitleFr,
        work_social_security_number: data.workCertificate.socialSecurityNumber,
        work_reason: data.workCertificate.reason,
        work_approved_at: new Date().toISOString(),
      });
    }
    if (data.status === "approved" && (request.request_type === "salary_certificate" || request.request_type === "salary_advance")) {
      if (!data.salaryCertificate) throw new Error("Renseignez les informations de l’employé avant d’accepter.");
      update.salary_document = { ...data.salaryCertificate, approvedAt: new Date().toISOString() };
    }
    const { error } = await context.supabase
      .from("employee_requests")
      .update(update)
      .eq("id", data.id)
      .neq("user_id", context.userId);
    if (error) throw new Error("La demande n’a pas pu être mise à jour.");
    return { ok: true };
  });

export const reviewJobApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    id: z.string().uuid(),
    status: z.enum(APPLICATION_STATUSES),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isHr } = await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "applications.review" });
    if (!isHr) throw new Error("Vous n’avez pas la permission pour cette action.");
    const { error } = await context.supabase
      .from("job_applications")
      .update({ status: data.status, reviewed_by: context.userId })
      .eq("id", data.id);
    if (error) throw new Error("La candidature n’a pas pu être mise à jour.");
    return { ok: true };
  });

export const getApplicationCvDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isHr } = await context.supabase.rpc("has_permission", { _user_id: context.userId, _permission: "applications.review" });
    if (!isHr) throw new Error("Vous n’avez pas la permission pour cette action.");
    const { data: application, error } = await context.supabase
      .from("job_applications")
      .select("cv_path")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("CV introuvable.");
    const { data: file, error: downloadError } = await context.supabase.storage
      .from("job-cvs")
      .download(application.cv_path);
    if (downloadError) throw new Error("Le CV n’a pas pu être ouvert.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    return {
      fileName: application.cv_path.split("/").pop() ?? "candidature.pdf",
      contentBase64: bytesToBase64(bytes),
    };
  });
