import { describe, expect, it } from "vitest";
import { employeeRequestSchema, hasOfficialCertificate, MAX_CV_SIZE, validatePdfFile } from "@/lib/request-schemas";

describe("Candidatures et demandes internes", () => {
  it("accepte un PDF de 5 Mo maximum et refuse un fichier plus volumineux", () => {
    expect(validatePdfFile({ type: "application/pdf", size: MAX_CV_SIZE })).toBeNull();
    expect(validatePdfFile({ type: "application/pdf", size: MAX_CV_SIZE + 1 })).toContain("5 Mo");
  });

  it("refuse un CV qui n'est pas un PDF", () => {
    expect(validatePdfFile({ type: "image/png", size: 1000 })).toContain("PDF");
  });

  it("exige les deux dates pour une demande de congé", () => {
    const result = employeeRequestSchema.safeParse({ requestType: "leave", details: "" });
    expect(result.success).toBe(false);
  });

  it("refuse une date de fin de congé antérieure à la date de début", () => {
    const result = employeeRequestSchema.safeParse({
      requestType: "leave",
      details: "",
      startDate: "2026-12-20",
      endDate: "2026-12-19",
    });
    expect(result.success).toBe(false);
  });

  it("accepte un certificat de travail sans dates de congé", () => {
    const result = employeeRequestSchema.safeParse({ requestType: "work_certificate", details: "Pour un dossier bancaire" });
    expect(result.success).toBe(true);
  });

  it.each(["absence_recovery", "exit_authorization", "salary_certificate", "mission_order", "salary_advance"])("accepte la nouvelle demande %s sans la confondre avec une attestation de travail", (requestType) => {
    expect(employeeRequestSchema.safeParse({ requestType, details: "Précisions pour les RH" }).success).toBe(true);
    expect(hasOfficialCertificate(requestType)).toBe(requestType === "salary_certificate" || requestType === "salary_advance");
  });

  it("refuse un type de demande inconnu", () => {
    expect(employeeRequestSchema.safeParse({ requestType: "unknown" }).success).toBe(false);
  });
});
