import fontkit from "@pdf-lib/fontkit";
import ArabicReshaper from "arabic-reshaper";
import bidiFactory from "bidi-js";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";

const bidi = bidiFactory();

export interface OfficialDocumentAssets {
  templateBytes: Uint8Array;
  fontBytes: Uint8Array;
}

interface FieldBox {
  x: number;
  top: number;
  width: number;
  height: number;
  fontSize?: number;
  align?: "left" | "center" | "right";
}

export function formatNumericDate(value: string): string {
  const date = value.slice(0, 10);
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) throw new Error("La date du document est invalide.");
  return `${year}/${month}/${day}`;
}

function containsArabic(value: string): boolean {
  return /[\u0600-\u06ff]/.test(value);
}

export function shapeArabicText(value: string): string {
  if (!containsArabic(value)) return value;
  const reshaped = ArabicReshaper.convertArabic(value);
  return bidi.getReorderedString(reshaped, bidi.getEmbeddingLevels(reshaped, "rtl"));
}

export async function openOfficialDocument(assets: OfficialDocumentAssets) {
  const pdf = await PDFDocument.load(assets.templateBytes);
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(assets.fontBytes, { subset: true });
  const page = pdf.getPages()[0];
  if (!page) throw new Error("Le modèle du document est vide.");
  return { pdf, page, font };
}

function clearField(page: PDFPage, box: FieldBox) {
  page.drawRectangle({
    x: box.x,
    y: page.getHeight() - box.top - box.height,
    width: box.width,
    height: box.height,
    color: rgb(1, 1, 1),
  });
}

export function drawField(page: PDFPage, font: PDFFont, value: string, box: FieldBox) {
  clearField(page, box);
  const text = shapeArabicText(value.trim());
  let size = box.fontSize ?? 10;
  while (font.widthOfTextAtSize(text, size) > box.width - 4 && size > 4) size -= 0.25;
  const textWidth = font.widthOfTextAtSize(text, size);
  const align = box.align ?? (containsArabic(value) ? "right" : "left");
  const x = align === "right"
    ? box.x + box.width - textWidth - 2
    : align === "center"
      ? box.x + (box.width - textWidth) / 2
      : box.x + 2;
  const bottom = page.getHeight() - box.top - box.height;
  const y = bottom + (box.height - size) / 2 + size * 0.2;
  page.drawText(text, { x, y, size, font, color: rgb(0.08, 0.12, 0.16) });
}

function wrapText(value: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of value.trim().split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(shapeArabicText(candidate), size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawMultilineField(page: PDFPage, font: PDFFont, value: string, box: FieldBox, maxLines = 3) {
  clearField(page, box);
  let size = box.fontSize ?? 9;
  let lines = wrapText(value, font, size, box.width - 4);
  while (lines.length > maxLines && size > 5) {
    size -= 0.5;
    lines = wrapText(value, font, size, box.width - 4);
  }
  if (lines.length > maxLines) throw new Error("La note est trop longue pour l’attestation. Raccourcissez-la avant de l’accepter.");
  const rtl = containsArabic(value);
  const lineHeight = size * 1.45;
  lines.forEach((line, index) => {
    const text = shapeArabicText(line);
    const width = font.widthOfTextAtSize(text, size);
    const x = box.align === "center"
      ? box.x + (box.width - width) / 2
      : rtl || box.align === "right"
        ? box.x + box.width - width - 2
        : box.x + 2;
    page.drawText(text, {
      x,
      y: page.getHeight() - box.top - size - index * lineHeight,
      size,
      font,
      color: rgb(0.08, 0.12, 0.16),
    });
  });
}
