import leaveTemplate from "@/assets/attestation-conge-officielle.pdf.asset.json";
import workTemplate from "@/assets/attestation-travail-vierge.pdf.asset.json";
import arabicFont from "@/assets/etuc-arabic-font.ttf.asset.json";
import type { OfficialDocumentAssets } from "@/lib/pdf-text";

// Never derive outbound asset requests from the incoming request URL or Host header.
const ASSET_ORIGIN = "https://chlef-transit-companion.lovable.app";

async function fetchAsset(path: string): Promise<Uint8Array> {
  const response = await fetch(new URL(path, ASSET_ORIGIN));
  if (!response.ok) throw new Error("Une ressource du document officiel est indisponible.");
  return new Uint8Array(await response.arrayBuffer());
}

export async function loadOfficialDocumentAssets(kind: "leave" | "work"): Promise<OfficialDocumentAssets> {
  const template = kind === "leave" ? leaveTemplate : workTemplate;
  const [templateBytes, fontBytes] = await Promise.all([
    fetchAsset(template.url),
    fetchAsset(arabicFont.url),
  ]);
  return { templateBytes, fontBytes };
}

export async function loadDocumentFont(): Promise<Uint8Array> {
  return fetchAsset(arabicFont.url);
}
