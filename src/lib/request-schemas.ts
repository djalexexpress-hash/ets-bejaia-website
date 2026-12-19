import { z } from "zod";

export const MAX_CV_SIZE = 5 * 1024 * 1024;

export const jobApplicationFieldsSchema = z.object({
  fullName: z.string().trim().min(2, "Le nom complet doit contenir au moins 2 caractères.").max(120, "Le nom complet ne peut pas dépasser 120 caractères."),
  email: z.string().trim().email("L’adresse e-mail est invalide.").max(255, "L’adresse e-mail ne peut pas dépasser 255 caractères."),
  phone: z.string().trim().regex(/^[+0-9().\s-]{6,30}$/, "Le numéro de téléphone est invalide."),
  positionTitle: z.string().trim().min(2, "Le poste souhaité doit contenir au moins 2 caractères.").max(160, "Le poste souhaité ne peut pas dépasser 160 caractères."),
  message: z.string().trim().max(2000, "Le message ne peut pas dépasser 2 000 caractères."),
});

export function validatePdfFile(file: { size: number; type: string }): string | null {
  if (file.type !== "application/pdf") return "Le CV doit être un fichier PDF.";
  if (file.size <= 0) return "Le fichier PDF est vide.";
  if (file.size > MAX_CV_SIZE) return "Le CV ne peut pas dépasser 5 Mo.";
  return null;
}

export const EMPLOYEE_DOCUMENTS = [
  { type: "leave", fr: "Congés annuels", ar: "العطل السنوية" },
  { type: "absence_recovery", fr: "Absences / récupérations", ar: "الغيابات / التعويضات" },
  { type: "exit_authorization", fr: "Autorisations de sortie", ar: "تراخيص الخروج" },
  { type: "salary_certificate", fr: "Attestation de salaire", ar: "شهادة الراتب" },
  { type: "mission_order", fr: "Ordre de mission", ar: "أمر بمهمة" },
  { type: "salary_advance", fr: "Avance sur salaire", ar: "تسبيق على الراتب" },
  { type: "work_certificate", fr: "Attestation de travail", ar: "شهادة العمل" },
] as const;

export type EmployeeRequestType = typeof EMPLOYEE_DOCUMENTS[number]["type"];

export function employeeDocumentLabel(type: string, t: (fr: string, ar: string) => string) {
  const document = EMPLOYEE_DOCUMENTS.find((item) => item.type === type);
  return document ? t(document.fr, document.ar) : t("Demande administrative", "طلب إداري");
}

export function hasOfficialCertificate(type: string): type is "leave" | "work_certificate" | "salary_certificate" | "salary_advance" {
  return type === "leave" || type === "work_certificate" || type === "salary_certificate" || type === "salary_advance";
}

export const employeeRequestSchema = z.object({
  requestType: z.enum(["work_certificate", "leave", "absence_recovery", "exit_authorization", "salary_certificate", "mission_order", "salary_advance"]),
  details: z.string().trim().max(2000, "La précision ne peut pas dépasser 2 000 caractères.").default(""),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La date de début est invalide.").optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La date de fin est invalide.").optional(),
}).superRefine((value, ctx) => {
  if (value.requestType === "leave") {
    if (!value.startDate) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "La date de début est obligatoire pour un congé." });
    }
    if (!value.endDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "La date de fin est obligatoire pour un congé." });
    }
    if (value.startDate && value.endDate && value.endDate < value.startDate) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "La date de fin doit être postérieure ou égale à la date de début." });
    }
  } else if (value.startDate || value.endDate) {
    ctx.addIssue({ code: "custom", message: "Seule une demande de congé comporte des dates de congé." });
  }
});

export const REQUEST_STATUSES = ["submitted", "in_review", "approved", "rejected"] as const;
export const APPLICATION_STATUSES = ["new", "reviewed", "contacted", "rejected"] as const;
