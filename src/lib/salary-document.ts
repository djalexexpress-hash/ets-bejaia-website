import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { drawField, formatNumericDate } from "@/lib/pdf-text";
import { salaryCertificateSchema, type SalaryCertificateInput } from "@/lib/certificate-schemas";

export function canDownloadSalaryDocument(request: { user_id: string; status: string; request_type: string }, userId: string, reviewer = false) {
  return (request.user_id === userId || reviewer) && request.status === "approved" && (request.request_type === "salary_certificate" || request.request_type === "salary_advance");
}

export async function createSalaryDocument(data: SalaryCertificateInput & { requestType: "salary_certificate" | "salary_advance"; approvedAt: string }, fontBytes: Uint8Array) {
  const fields = salaryCertificateSchema.parse(data);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const page = pdf.addPage([595.28, 841.89]);
  const title = data.requestType === "salary_certificate" ? "ATTESTATION DE SALAIRE" : "AVANCE SUR SALAIRE";
  pdf.setTitle(`${title} — ${fields.documentNumber}`);
  pdf.setAuthor("E.T.U.C Chlef");
  const line = (text: string, top: number, size = 11) => drawField(page, font, text, { x: 45, top, width: 505, height: 30, fontSize: size });
  line("E.T.U.C CHLEF", 45, 20);
  line(title, 100, 18);
  line("DOCUMENT PROVISOIRE — À VALIDER ET SIGNER PAR LES RH", 145, 10);
  page.drawLine({ start: { x: 45, y: 650 }, end: { x: 550, y: 650 }, color: rgb(0.2, 0.3, 0.4) });
  line(`Référence : ${fields.documentNumber}`, 200);
  line(`Acceptation RH : ${formatNumericDate(data.approvedAt)}`, 235);
  line("INFORMATIONS DE L’EMPLOYÉ", 290, 13);
  line(`Nom complet : ${fields.employeeName}`, 335);
  line(`Numéro d’enregistrement : ${fields.employeeNumber}`, 375);
  line(`Fonction : ${fields.jobTitle}`, 415);
  line(`Service : ${fields.department}`, 455);
  line(`${data.requestType === "salary_certificate" ? "Salaire" : "Montant de l’avance"} : ${fields.amount ? `${fields.amount} DA` : "Non renseigné par les RH"}`, 515);
  line(`Période : ${fields.period || "Non renseignée par les RH"}`, 555);
  line("Demande acceptée en ligne. Ce document ne prouve pas un versement.", 615, 10);
  line("Visa et signature des RH :", 675);
  line("Aucune signature ni aucun cachet ne sont générés automatiquement.", 770, 9);
  return pdf.save();
}