import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export interface LeaveRequestAccess {
  user_id: string;
  request_type: string;
  status: string;
}

export interface LeaveDocumentData {
  id: string;
  userId: string;
  email: string;
  startDate: string;
  endDate: string;
  approvedAt: string;
}

export function canDownloadLeaveDocument(request: LeaveRequestAccess, userId: string): boolean {
  return request.user_id === userId && request.request_type === "leave" && request.status === "approved";
}

export function leaveDurationDays(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    throw new Error("La période de congé est invalide.");
  }
  return Math.round((end - start) / 86_400_000) + 1;
}

function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) throw new Error("La date de congé est invalide.");
  return `${day}/${month}/${year}`;
}

function formatApprovalDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) throw new Error("La date d’approbation est invalide.");
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function drawWrapped(
  page: PDFPage,
  text: string,
  options: {
    x: number;
    y: number;
    maxWidth: number;
    font: PDFFont;
    size: number;
    lineHeight?: number;
    color?: ReturnType<typeof rgb>;
  },
): number {
  const lineHeight = options.lineHeight ?? options.size * 1.45;
  const color = options.color ?? rgb(0.12, 0.16, 0.22);
  const lines: string[] = [];
  let line = "";

  for (const word of text.trim().split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && options.font.widthOfTextAtSize(candidate, options.size) > options.maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);

  lines.forEach((entry, index) => {
    page.drawText(entry, {
      x: options.x,
      y: options.y - index * lineHeight,
      size: options.size,
      font: options.font,
      color,
    });
  });
  return options.y - Math.max(lines.length - 1, 0) * lineHeight;
}

export async function createLeaveDocument(data: LeaveDocumentData): Promise<Uint8Array> {
  const duration = leaveDurationDays(data.startDate, data.endDate);
  const reference = `CONGE-${data.id.slice(0, 8).toUpperCase()}`;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Confirmation de congé ${reference}`);
  pdf.setAuthor("E.T.U.C Chlef");
  pdf.setSubject("Confirmation d’une demande de congé acceptée");
  pdf.setCreator("Espace membre E.T.U.C Chlef");
  pdf.setProducer("E.T.U.C Chlef");

  const page = pdf.addPage([595.28, 841.89]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.035, 0.16, 0.25);
  const azure = rgb(0.05, 0.48, 0.68);
  const muted = rgb(0.35, 0.41, 0.47);
  const border = rgb(0.82, 0.86, 0.89);

  page.drawRectangle({ x: 0, y: 763, width: 595.28, height: 78.89, color: navy });
  page.drawText("E.T.U.C CHLEF", { x: 48, y: 801, size: 21, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Établissement de Transport Urbain et Suburbain", {
    x: 48,
    y: 781,
    size: 10,
    font: regular,
    color: rgb(0.84, 0.91, 0.95),
  });
  page.drawText("RESSOURCES HUMAINES", { x: 405, y: 793, size: 9, font: bold, color: rgb(0.84, 0.91, 0.95) });

  page.drawText("CONFIRMATION DE CONGÉ", { x: 48, y: 704, size: 22, font: bold, color: navy });
  page.drawText(`Référence : ${reference}`, { x: 48, y: 680, size: 10, font: regular, color: muted });
  page.drawLine({ start: { x: 48, y: 660 }, end: { x: 547, y: 660 }, thickness: 1.5, color: azure });

  let y = drawWrapped(page, "La présente confirmation atteste que la demande de congé du membre identifié ci-dessous a été acceptée par les ressources humaines de l’E.T.U.C Chlef.", {
    x: 48,
    y: 620,
    maxWidth: 499,
    font: regular,
    size: 11,
    lineHeight: 17,
  });

  y -= 45;
  page.drawText("INFORMATIONS DU MEMBRE", { x: 48, y, size: 10, font: bold, color: azure });
  y -= 26;
  page.drawText("Adresse e-mail", { x: 48, y, size: 9, font: bold, color: muted });
  y = drawWrapped(page, data.email, { x: 210, y, maxWidth: 337, font: regular, size: 11, lineHeight: 15 });
  y -= 29;
  page.drawText("Identifiant membre", { x: 48, y, size: 9, font: bold, color: muted });
  y = drawWrapped(page, data.userId, { x: 210, y, maxWidth: 337, font: regular, size: 10, lineHeight: 14 });
  y -= 29;
  page.drawText("Date d’approbation", { x: 48, y, size: 9, font: bold, color: muted });
  page.drawText(formatApprovalDate(data.approvedAt), { x: 210, y, size: 11, font: regular, color: navy });

  const periodTop = y - 44;
  const periodBottom = periodTop - 126;
  page.drawRectangle({ x: 48, y: periodBottom, width: 499, height: 126, color: rgb(0.96, 0.98, 0.99), borderColor: border, borderWidth: 1 });
  page.drawText("PÉRIODE ACCEPTÉE", { x: 66, y: periodTop - 24, size: 10, font: bold, color: azure });
  page.drawText("Date de début", { x: 66, y: periodTop - 55, size: 9, font: bold, color: muted });
  page.drawText(formatDate(data.startDate), { x: 66, y: periodTop - 77, size: 15, font: bold, color: navy });
  page.drawText("Date de fin", { x: 249, y: periodTop - 55, size: 9, font: bold, color: muted });
  page.drawText(formatDate(data.endDate), { x: 249, y: periodTop - 77, size: 15, font: bold, color: navy });
  page.drawText("Durée", { x: 424, y: periodTop - 55, size: 9, font: bold, color: muted });
  page.drawText(`${duration} jour${duration > 1 ? "s" : ""}`, { x: 424, y: periodTop - 77, size: 15, font: bold, color: navy });
  page.drawText("La durée est calculée en jours calendaires, dates de début et de fin incluses.", {
    x: 66,
    y: periodBottom + 15,
    size: 8.5,
    font: regular,
    color: muted,
  });

  page.drawText("Cachet et signature du service RH", { x: 337, y: 190, size: 10, font: bold, color: navy });
  page.drawRectangle({ x: 337, y: 85, width: 210, height: 88, borderColor: border, borderWidth: 1 });
  page.drawText("Document généré électroniquement par l’espace membre E.T.U.C Chlef.", {
    x: 48,
    y: 48,
    size: 8,
    font: regular,
    color: muted,
  });

  return pdf.save();
}
