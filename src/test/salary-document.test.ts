import { describe, expect, it } from "vitest";
import { canDownloadSalaryDocument } from "@/lib/salary-document";
import { salaryCertificateSchema } from "@/lib/certificate-schemas";

describe.each(["salary_certificate", "salary_advance"])("PDF %s", (request_type) => {
  const request = { user_id: "owner", status: "approved", request_type };
  it("requires approval", () => {
    expect(canDownloadSalaryDocument(request, "owner")).toBe(true);
    for (const status of ["submitted", "in_review", "rejected"]) expect(canDownloadSalaryDocument({ ...request, status }, "owner")).toBe(false);
  });
  it("allows only the owner or an authorized reviewer", () => {
    expect(canDownloadSalaryDocument(request, "other")).toBe(false);
    expect(canDownloadSalaryDocument(request, "reviewer", true)).toBe(true);
    expect(canDownloadSalaryDocument({ ...request, request_type: "mission_order" }, "owner")).toBe(false);
  });
});

it("requires employee identity but never invents an amount", () => {
  const fields = { documentNumber: "2026-10", employeeName: "Employé exemple", employeeNumber: "10", jobTitle: "Conducteur", department: "Transport" };
  expect(salaryCertificateSchema.parse(fields).amount).toBe("");
  expect(salaryCertificateSchema.safeParse({ ...fields, employeeName: "" }).success).toBe(false);
  expect(salaryCertificateSchema.safeParse({ ...fields, amount: "-100" }).success).toBe(false);
});