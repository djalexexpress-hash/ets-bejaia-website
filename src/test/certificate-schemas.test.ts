import { describe, expect, it } from "vitest";
import { leaveCertificateSchema, workCertificateSchema } from "@/lib/certificate-schemas";

const leaveCertificate = {
  documentNumber: "125",
  employeeName: "موظف تجريبي",
  employeeNumber: "2026-045",
  jobTitle: "سائق حافلة",
  department: "المصلحة التجارية",
  leaveType: "annual",
  returnDate: "2027-01-16",
};

const workCertificate = {
  documentNumber: "126",
  employeeNameAr: "موظف تجريبي",
  employeeNameFr: "EMPLOYE TEST",
  birthDate: "1990-05-12",
  birthPlace: "الشلف",
  hireDate: "2020-02-01",
  jobTitleAr: "سائق حافلة",
  jobTitleFr: "CHAUFFEUR DE BUS",
  socialSecurityNumber: "123456789012",
  reason: "لاستعمالها في ملف إداري.",
};

describe("Official certificate information", () => {
  it("accepts complete leave and work certificate details", () => {
    expect(leaveCertificateSchema.safeParse(leaveCertificate).success).toBe(true);
    expect(workCertificateSchema.safeParse(workCertificate).success).toBe(true);
  });

  it("rejects a leave certificate without the employee identity", () => {
    expect(leaveCertificateSchema.safeParse({ ...leaveCertificate, employeeName: "" }).success).toBe(false);
  });

  it("rejects a work certificate without a valid social security number", () => {
    expect(workCertificateSchema.safeParse({ ...workCertificate, socialSecurityNumber: "ABC" }).success).toBe(false);
  });
});
