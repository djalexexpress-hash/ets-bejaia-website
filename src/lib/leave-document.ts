import type { LeaveCertificateInput } from "@/lib/certificate-schemas";
import { drawField, drawMultilineField, formatNumericDate, openOfficialDocument, type OfficialDocumentAssets } from "@/lib/pdf-text";

export interface LeaveRequestAccess {
  user_id: string;
  request_type: string;
  status: string;
}

export interface LeaveDocumentData extends LeaveCertificateInput {
  id: string;
  startDate: string;
  endDate: string;
  approvedAt: string;
  notes: string;
}

export function canDownloadLeaveDocument(request: LeaveRequestAccess, userId: string, isReviewer = false): boolean {
  return (request.user_id === userId || isReviewer) && request.request_type === "leave" && request.status === "approved";
}

export function leaveDurationDays(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    throw new Error("La période de congé est invalide.");
  }
  return Math.round((end - start) / 86_400_000) + 1;
}

const leaveTypeLabels = {
  annual: "عطلة سنوية",
  sick: "عطلة مرضية",
  exceptional: "عطلة استثنائية",
  other: "أخرى",
} as const;

export async function createLeaveDocument(data: LeaveDocumentData, assets: OfficialDocumentAssets): Promise<Uint8Array> {
  const duration = leaveDurationDays(data.startDate, data.endDate);
  const issueDate = formatNumericDate(data.approvedAt);
  const year = data.approvedAt.slice(0, 4);
  const { pdf, page, font } = await openOfficialDocument(assets);
  pdf.setTitle(`Attestation de congé ${data.documentNumber}/${year}`);
  pdf.setAuthor("E.T.U.C Chlef");
  pdf.setSubject("Attestation officielle de congé acceptée");
  pdf.setCreator("Espace RH E.T.U.C Chlef");
  pdf.setProducer("E.T.U.C Chlef");

  drawField(page, font, issueDate, { x: 407, top: 111, width: 99, height: 25, align: "center", fontSize: 10 });
  drawField(page, font, `${data.documentNumber}/${year}`, { x: 35, top: 111, width: 91, height: 25, align: "center", fontSize: 10 });
  drawField(page, font, data.employeeName, { x: 365, top: 325, width: 188, height: 27, fontSize: 11 });
  drawField(page, font, data.employeeNumber, { x: 103, top: 325, width: 185, height: 27, align: "center", fontSize: 11 });
  drawField(page, font, data.jobTitle, { x: 365, top: 390, width: 188, height: 27, fontSize: 11 });
  drawField(page, font, data.department, { x: 103, top: 390, width: 185, height: 27, fontSize: 11 });
  drawField(page, font, leaveTypeLabels[data.leaveType], { x: 350, top: 498, width: 203, height: 25, fontSize: 11 });
  drawField(page, font, `${duration} يومًا`, { x: 150, top: 498, width: 138, height: 25, align: "center", fontSize: 11 });
  drawField(page, font, formatNumericDate(data.startDate), { x: 450, top: 562, width: 103, height: 26, align: "center", fontSize: 10 });
  drawField(page, font, formatNumericDate(data.returnDate), { x: 184, top: 562, width: 104, height: 26, align: "center", fontSize: 10 });
  if (data.notes.trim()) {
    drawMultilineField(page, font, data.notes, { x: 190, top: 622, width: 363, height: 40, fontSize: 9 }, 3);
  }
  drawField(page, font, "موافق", { x: 335, top: 737, width: 218, height: 26, align: "center", fontSize: 11 });

  return pdf.save();
}
