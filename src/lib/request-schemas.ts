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

export const employeeRequestSchema = z.object({
  requestType: z.enum(["work_certificate", "leave"]),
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
    ctx.addIssue({ code: "custom", message: "Un certificat de travail ne comporte pas de dates de congé." });
  }
});

export const REQUEST_STATUSES = ["submitted", "in_review", "approved", "rejected"] as const;
export const APPLICATION_STATUSES = ["new", "reviewed", "contacted", "rejected"] as const;
