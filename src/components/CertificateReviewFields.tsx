import { salaryCertificateFromStored, type SalaryCertificateInput } from "@/lib/certificate-schemas";
import type { LeaveCertificateInput, WorkCertificateInput } from "@/lib/certificate-schemas";
import { useLanguage } from "@/components/LanguageContext";

export interface CertificateRequestData {
  request_type: string;
  salary_document?: unknown;
  leave_document_number: string | null;
  leave_employee_name: string | null;
  leave_employee_number: string | null;
  leave_job_title: string | null;
  leave_department: string | null;
  leave_type: string | null;
  leave_return_date: string | null;
  work_document_number: string | null;
  work_employee_name_ar: string | null;
  work_employee_name_fr: string | null;
  work_birth_date: string | null;
  work_birth_place: string | null;
  work_hire_date: string | null;
  work_job_title_ar: string | null;
  work_job_title_fr: string | null;
  work_social_security_number: string | null;
  work_reason: string | null;
}

export type CertificateValues = {
  leave?: LeaveCertificateInput;
  work?: WorkCertificateInput;
  salary?: SalaryCertificateInput;
};

export function leaveCertificateFromRequest(request: CertificateRequestData): LeaveCertificateInput {
  return {
    documentNumber: request.leave_document_number ?? "",
    employeeName: request.leave_employee_name ?? "",
    employeeNumber: request.leave_employee_number ?? "",
    jobTitle: request.leave_job_title ?? "",
    department: request.leave_department ?? "",
    leaveType: request.leave_type === "sick" || request.leave_type === "exceptional" || request.leave_type === "other" ? request.leave_type : "annual",
    returnDate: request.leave_return_date ?? "",
  };
}

export function workCertificateFromRequest(request: CertificateRequestData): WorkCertificateInput {
  return {
    documentNumber: request.work_document_number ?? "",
    employeeNameAr: request.work_employee_name_ar ?? "",
    employeeNameFr: request.work_employee_name_fr ?? "",
    birthDate: request.work_birth_date ?? "",
    birthPlace: request.work_birth_place ?? "",
    hireDate: request.work_hire_date ?? "",
    jobTitleAr: request.work_job_title_ar ?? "",
    jobTitleFr: request.work_job_title_fr ?? "",
    socialSecurityNumber: request.work_social_security_number ?? "",
    reason: request.work_reason ?? "",
  };
}

const inputClass = "mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal";

function TextField({ label, value, onChange, type = "text", dir, maxLength = 120 }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date";
  dir?: "ltr" | "rtl";
  maxLength?: number;
}) {
  return <label className="block text-sm font-semibold">
    {label}
    <input type={type} value={value} dir={dir} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} className={inputClass} />
  </label>;
}

export function CertificateReviewFields({ request, values, onChange }: {
  request: CertificateRequestData;
  values: CertificateValues | undefined;
  onChange: (values: CertificateValues) => void;
}) {
  const { t } = useLanguage();

  if (request.request_type === "leave") {
    const certificate = values?.leave ?? leaveCertificateFromRequest(request);
    const update = (patch: Partial<LeaveCertificateInput>) => onChange({ leave: { ...certificate, ...patch } });
    return <fieldset className="mt-5 rounded-xl border border-border bg-surface/60 p-4">
      <legend className="px-2 font-display text-base font-bold text-primary">{t("Informations de l’attestation de congé", "معلومات شهادة العطلة")}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("Numéro du document", "رقم الوثيقة")} value={certificate.documentNumber} onChange={(documentNumber) => update({ documentNumber })} maxLength={50} />
        <TextField label={t("Nom complet de l’employé", "الاسم الكامل للموظف")} value={certificate.employeeName} onChange={(employeeName) => update({ employeeName })} dir="rtl" />
        <TextField label={t("Numéro d’enregistrement", "رقم التسجيل")} value={certificate.employeeNumber} onChange={(employeeNumber) => update({ employeeNumber })} maxLength={60} />
        <TextField label={t("Fonction", "الوظيفة")} value={certificate.jobTitle} onChange={(jobTitle) => update({ jobTitle })} dir="rtl" />
        <TextField label={t("Service", "المصلحة")} value={certificate.department} onChange={(department) => update({ department })} dir="rtl" />
        <label className="block text-sm font-semibold">{t("Type de congé", "نوع العطلة")}
          <select value={certificate.leaveType} onChange={(event) => update({ leaveType: event.target.value as LeaveCertificateInput["leaveType"] })} className={inputClass}>
            <option value="annual">{t("Congé annuel", "عطلة سنوية")}</option>
            <option value="sick">{t("Congé maladie", "عطلة مرضية")}</option>
            <option value="exceptional">{t("Congé exceptionnel", "عطلة استثنائية")}</option>
            <option value="other">{t("Autre", "أخرى")}</option>
          </select>
        </label>
        <TextField label={t("Date de reprise", "تاريخ الاستئناف")} value={certificate.returnDate} onChange={(returnDate) => update({ returnDate })} type="date" />
      </div>
    </fieldset>;
  }

  if (request.request_type === "salary_certificate" || request.request_type === "salary_advance") {
    const certificate = values?.salary ?? salaryCertificateFromStored(request.salary_document);
    const update = (patch: Partial<SalaryCertificateInput>) => onChange({ salary: { ...certificate, ...patch } });
    return <fieldset className="mt-5 rounded-xl border border-border bg-surface/60 p-4">
      <legend className="px-2 font-display text-base font-bold text-primary">{t("Informations du document de salaire", "معلومات وثيقة الراتب")}</legend>
      <p className="mb-4 text-sm text-muted-foreground">{t("PDF provisoire en français. Complétez l’identité avant acceptation. Les montants et périodes non renseignés seront signalés, sans signature ni cachet.", "ملف مؤقت باللغة الفرنسية. أكمل الهوية قبل القبول. تُذكر المبالغ والفترات غير المحددة دون توقيع أو ختم.")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t("Numéro du document", "رقم الوثيقة")} value={certificate.documentNumber} onChange={(documentNumber) => update({ documentNumber })} maxLength={50} />
        <TextField label={t("Nom complet de l’employé", "الاسم الكامل للموظف")} value={certificate.employeeName} onChange={(employeeName) => update({ employeeName })} />
        <TextField label={t("Numéro d’enregistrement", "رقم التسجيل")} value={certificate.employeeNumber} onChange={(employeeNumber) => update({ employeeNumber })} maxLength={60} />
        <TextField label={t("Fonction", "الوظيفة")} value={certificate.jobTitle} onChange={(jobTitle) => update({ jobTitle })} />
        <TextField label={t("Service", "المصلحة")} value={certificate.department} onChange={(department) => update({ department })} />
        <TextField label={request.request_type === "salary_advance" ? t("Montant de l’avance en DA (facultatif)", "مبلغ التسبيق بالدينار (اختياري)") : t("Salaire en DA (facultatif)", "الراتب بالدينار (اختياري)")} value={certificate.amount} onChange={(amount) => update({ amount })} maxLength={20} />
        <TextField label={t("Période concernée (facultatif)", "الفترة المعنية (اختياري)")} value={certificate.period} onChange={(period) => update({ period })} />
      </div>
    </fieldset>;
  }
  if (request.request_type !== "work_certificate") return null;

  const certificate = values?.work ?? workCertificateFromRequest(request);
  const update = (patch: Partial<WorkCertificateInput>) => onChange({ work: { ...certificate, ...patch } });
  return <fieldset className="mt-5 rounded-xl border border-border bg-surface/60 p-4">
    <legend className="px-2 font-display text-base font-bold text-primary">{t("Informations de l’attestation de travail", "معلومات شهادة العمل")}</legend>
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label={t("Numéro du document", "رقم الوثيقة")} value={certificate.documentNumber} onChange={(documentNumber) => update({ documentNumber })} maxLength={50} />
      <TextField label={t("Numéro de sécurité sociale", "رقم الضمان الاجتماعي")} value={certificate.socialSecurityNumber} onChange={(socialSecurityNumber) => update({ socialSecurityNumber })} maxLength={30} />
      <TextField label={t("Nom complet en arabe", "الاسم الكامل بالعربية")} value={certificate.employeeNameAr} onChange={(employeeNameAr) => update({ employeeNameAr })} dir="rtl" />
      <TextField label={t("Nom complet en français", "الاسم الكامل بالفرنسية")} value={certificate.employeeNameFr} onChange={(employeeNameFr) => update({ employeeNameFr })} />
      <TextField label={t("Date de naissance", "تاريخ الميلاد")} value={certificate.birthDate} onChange={(birthDate) => update({ birthDate })} type="date" />
      <TextField label={t("Lieu de naissance", "مكان الميلاد")} value={certificate.birthPlace} onChange={(birthPlace) => update({ birthPlace })} dir="rtl" maxLength={100} />
      <TextField label={t("Date de recrutement", "تاريخ التوظيف")} value={certificate.hireDate} onChange={(hireDate) => update({ hireDate })} type="date" />
      <TextField label={t("Fonction en arabe", "الوظيفة بالعربية")} value={certificate.jobTitleAr} onChange={(jobTitleAr) => update({ jobTitleAr })} dir="rtl" />
      <TextField label={t("Fonction en français", "الوظيفة بالفرنسية")} value={certificate.jobTitleFr} onChange={(jobTitleFr) => update({ jobTitleFr })} />
      <label className="block text-sm font-semibold sm:col-span-2">{t("Motif de l’attestation", "سبب شهادة العمل")}
        <textarea value={certificate.reason} onChange={(event) => update({ reason: event.target.value })} rows={2} maxLength={300} dir="rtl" className={inputClass} />
      </label>
    </div>
  </fieldset>;
}
