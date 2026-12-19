import { getRequest } from "@tanstack/react-start/server";
import leaveTemplate from "@/assets/attestation-conge-officielle.pdf.asset.json";
import workTemplate from "@/assets/attestation-travail-vierge.pdf.asset.json";
import arabicFont from "@/assets/etuc-arabic-font.ttf.asset.json";
import type { OfficialDocumentAssets } from "@/lib/pdf-text";

async function fetchAsset(origin: string, path: string): Promise<Uint8Array> {
  const response = await fetch(new URL(path, origin));
  if (!response.ok) throw new Error("Une ressource du document officiel est indisponible.");
  return new Uint8Array(await response.arrayBuffer());
}

export async function loadOfficialDocumentAssets(kind: "leave" | "work"): Promise<OfficialDocumentAssets> {
  const origin = getRequest().url;
  const template = kind === "leave" ? leaveTemplate : workTemplate;
  const [templateBytes, fontBytes] = await Promise.all([
    fetchAsset(origin, template.url),
    fetchAsset(origin, arabicFont.url),
  ]);
  return { templateBytes, fontBytes };
}

export async function loadDocumentFont(): Promise<Uint8Array> {
  return fetchAsset(getRequest().url, arabicFont.url);
}
