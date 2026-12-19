import { z } from "zod";

const requiredText = (label: string, max = 120) => z.string().trim().min(2, `${label} est obligatoire.`).max(max, `${label} est trop long.`);
const documentNumber = z.string().trim().min(1, "Le numéro du document est obligatoire.").max(50, "Le numéro du document est trop long.");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La date est invalide.");

export const leaveCertificateSchema = z.object({
  documentNumber,
  employeeName: requiredText("Le nom de l’employé"),
  employeeNumber: z.string().trim().min(1, "Le numéro d’enregistrement est obligatoire.").max(60, "Le numéro d’enregistrement est trop long."),
  jobTitle: requiredText("La fonction"),
  department: requiredText("Le service"),
  leaveType: z.enum(["annual", "sick", "exceptional", "other"]),
  returnDate: isoDate,
});

export const workCertificateSchema = z.object({
  documentNumber,
  employeeNameAr: requiredText("Le nom en arabe"),
  employeeNameFr: requiredText("Le nom en français"),
  birthDate: isoDate,
  birthPlace: requiredText("Le lieu de naissance", 100),
  hireDate: isoDate,
  jobTitleAr: requiredText("La fonction en arabe"),
  jobTitleFr: requiredText("La fonction en français"),
  socialSecurityNumber: z.string().trim().regex(/^[0-9\s-]{6,30}$/, "Le numéro de sécurité sociale est invalide."),
  reason: requiredText("Le motif", 300),
});

export type LeaveCertificateInput = z.infer<typeof leaveCertificateSchema>;
export type WorkCertificateInput = z.infer<typeof workCertificateSchema>;

export function isLeaveReturnDateValid(endDate: string, returnDate: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(endDate) && returnDate > endDate;
}

export const salaryCertificateSchema = z.object({
  documentNumber,
  employeeName: requiredText("Le nom de l’employé"),
  employeeNumber: z.string().trim().min(1).max(60),
  jobTitle: requiredText("La fonction"),
  department: requiredText("Le service"),
  amount: z.string().trim().max(20).regex(/^$|^[0-9]{1,12}([.,][0-9]{1,2})?$/, "Le montant doit être un nombre positif.").default(""),
  period: z.string().trim().max(120).default(""),
});
export type SalaryCertificateInput = z.infer<typeof salaryCertificateSchema>;
export function salaryCertificateFromStored(value: unknown): SalaryCertificateInput {
  const parsed = salaryCertificateSchema.safeParse(value);
  return parsed.success ? parsed.data : { documentNumber: "", employeeName: "", employeeNumber: "", jobTitle: "", department: "", amount: "", period: "" };
}
