import type { WorkCertificateInput } from "@/lib/certificate-schemas";
import { drawField, formatNumericDate, openOfficialDocument, type OfficialDocumentAssets } from "@/lib/pdf-text";

export interface WorkRequestAccess {
  user_id: string;
  request_type: string;
  status: string;
}

export interface WorkDocumentData extends WorkCertificateInput {
  id: string;
  approvedAt: string;
}

export function canDownloadWorkDocument(request: WorkRequestAccess, userId: string, isReviewer = false): boolean {
  return (request.user_id === userId || isReviewer) && request.request_type === "work_certificate" && request.status === "approved";
}

export async function createWorkDocument(data: WorkDocumentData, assets: OfficialDocumentAssets): Promise<Uint8Array> {
  const issueDate = formatNumericDate(data.approvedAt);
  const year = data.approvedAt.slice(0, 4);
  const { pdf, page, font } = await openOfficialDocument(assets);
  pdf.setTitle(`Attestation de travail ${data.documentNumber}/${year}`);
  pdf.setAuthor("E.T.U.C Chlef");
  pdf.setSubject("Attestation officielle de travail");
  pdf.setCreator("Espace RH E.T.U.C Chlef");
  pdf.setProducer("E.T.U.C Chlef");

  drawField(page, font, issueDate, { x: 126, top: 141, width: 57, height: 23, align: "center", fontSize: 9 });
  drawField(page, font, issueDate, { x: 413, top: 141, width: 57, height: 23, align: "center", fontSize: 9 });
  drawField(page, font, `${data.documentNumber}/${year}`, { x: 428, top: 159, width: 59, height: 25, align: "center", fontSize: 9 });
  drawField(page, font, data.employeeNameAr, { x: 298, top: 328, width: 142, height: 26, fontSize: 11 });
  drawField(page, font, formatNumericDate(data.hireDate), { x: 212, top: 360, width: 68, height: 25, align: "center", fontSize: 9 });
  drawField(page, font, data.birthPlace, { x: 329, top: 360, width: 51, height: 25, fontSize: 9 });
  drawField(page, font, formatNumericDate(data.birthDate), { x: 382, top: 360, width: 66, height: 25, align: "center", fontSize: 9 });
  drawField(page, font, data.jobTitleAr, { x: 298, top: 392, width: 145, height: 25, fontSize: 11 });
  drawField(page, font, data.socialSecurityNumber, { x: 249, top: 450, width: 166, height: 25, align: "center", fontSize: 10 });
  drawField(page, font, data.reason, { x: 249, top: 480, width: 229, height: 26, fontSize: 10 });
  drawField(page, font, data.employeeNameFr, { x: 190, top: 577, width: 340, height: 25, align: "left", fontSize: 10 });
  drawField(page, font, data.jobTitleFr, { x: 156, top: 601, width: 374, height: 26, align: "left", fontSize: 10 });

  return pdf.save();
}
