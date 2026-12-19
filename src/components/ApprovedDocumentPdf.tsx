import { getApprovedSalaryDocument } from "@/lib/salary.functions";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import { getApprovedLeaveDocument } from "@/lib/leave.functions";
import { getApprovedWorkDocument } from "@/lib/work.functions";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

export function ApprovedDocumentPdf({ requestId, requestType }: { requestId: string; requestType: "leave" | "work_certificate" | "salary_certificate" | "salary_advance" }) {
  const { t } = useLanguage();
  const getLeaveDocument = useServerFn(getApprovedLeaveDocument);
  const getWorkDocument = useServerFn(getApprovedWorkDocument);
  const getSalaryDocument = useServerFn(getApprovedSalaryDocument);
  const [documentFile, setDocumentFile] = useState<{ blob: Blob; fileName: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setDocumentFile(null);
    setFailed(false);
    const load = requestType === "leave" ? getLeaveDocument : requestType === "work_certificate" ? getWorkDocument : getSalaryDocument;

    void load({ data: { id: requestId } }).then((result) => {
      const binary = window.atob(result.contentBase64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      if (active) setDocumentFile({
        blob: new Blob([bytes], { type: "application/pdf" }),
        fileName: result.fileName,
      });
    }).catch(() => {
      if (active) setFailed(true);
    });

    return () => { active = false; };
  }, [getLeaveDocument, getWorkDocument, getSalaryDocument, requestId, requestType, retry]);

  if (failed) {
    return <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-destructive">
      <span>{requestType === "salary_certificate" || requestType === "salary_advance" ? t("Le PDF n’a pas pu être préparé. Si la demande a été acceptée avant l’ajout du PDF, les RH doivent compléter les informations et l’accepter à nouveau.", "تعذّر تحضير الملف. إذا قُبل الطلب قبل إضافة الملف، يجب على الموارد البشرية إكمال المعلومات وقبوله مجددًا.") : t("Le PDF n’a pas pu être préparé.", "تعذّر تحضير ملف PDF.")}</span>
      <Button type="button" size="sm" variant="outline" onClick={() => setRetry((value) => value + 1)}>{t("Réessayer", "إعادة المحاولة")}</Button>
    </div>;
  }

  return <Button
    type="button"
    size="sm"
    variant="outline"
    className="mt-4"
    disabled={!documentFile}
    onClick={() => {
      if (!documentFile) return;
      void deliverFile(documentFile.blob, documentFile.fileName).catch(() => setFailed(true));
    }}
  >
    {documentFile ? <Download className="h-4 w-4" /> : <LoaderCircle className="h-4 w-4 animate-spin" />}
    {documentFile ? requestType === "salary_advance" ? t("Télécharger l’avance sur salaire", "تحميل وثيقة التسبيق") : t("Télécharger l’attestation", "تحميل الشهادة") : t("Préparation du PDF…", "جارٍ تحضير ملف PDF…")}
  </Button>;
}
