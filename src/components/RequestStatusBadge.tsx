import { useLanguage } from "@/components/LanguageContext";

const LABELS: Record<string, [string, string]> = {
  pending: ["En attente de validation", "Pending approval"],
  submitted: ["Envoyée", "Submitted"],
  in_review: ["En cours", "In review"],
  approved: ["Acceptée", "Approved"],
  rejected: ["Refusée", "Rejected"],
  new: ["Nouvelle", "New"],
  reviewed: ["Examinée", "Reviewed"],
  contacted: ["Contacté", "Contacted"],
};

export function RequestStatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const labels = LABELS[status] ?? [status, status];
  const positive = status === "approved" || status === "contacted";
  const negative = status === "rejected";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${positive ? "bg-emerald-brand/15 text-emerald-brand" : negative ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>
      {t(labels[0], labels[1])}
    </span>
  );
}
