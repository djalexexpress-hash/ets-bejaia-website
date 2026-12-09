import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { useLanguage } from "@/components/LanguageContext";
import { KEY_STATS, SITE_BRAND } from "@/data/site-content";

export const Route = createFileRoute("/presentation")({
  head: () => ({
    meta: [
      { title: "Présentation – E.T.U.C CHLEF" },
      {
        name: "description",
        content: "Présentation de l'Établissement Public de Transport Urbain et Suburbain de la wilaya de Chlef (EPIC), missions et chiffres clés.",
      },
      { property: "og:title", content: "Présentation – E.T.U.C CHLEF" },
      { property: "og:description", content: "Statut EPIC, décrets de création et missions de service public de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PresentationPage,
});

function PresentationPage() {
  const { t } = useLanguage();

  const missions = [
    t("Assurer le transport public urbain et suburbain de voyageurs sur la wilaya de Chlef.", "ضمان نقل حضري وشبه حضري موثوق للمسافرين عبر ولاية الشلف."),
    t("Garantir la régularité, la sécurité et l'accessibilité des trajets quotidiens.", "ضمان الدقة في المواعيد والسلامة وسهولة الوصول في كل رحلة يومية."),
    t("Maintenir et moderniser le parc roulant et les installations techniques.", "صيانة وتحديث أسطول المركبات ومنشآت الحظيرة."),
    t("Développer les activités annexes (publicité sur bus, parking tiers, location avec chauffeur).", "تطوير الأنشطة الملحقة (الإشهار على الحافلات وتأجير الحافلات مع السائق)."),
  ];

  return (
    <div>
      <PageBanner
        title={t("Présentation", "من نحن")}
        subtitle={t(
          "Découvrez l'histoire, le statut juridique et les missions de service public de l'E.T.U.C Chlef.",
          "تعرّف على الوضع القانوني والتاريخ ومهمة الخدمة العمومية لمؤسسة النقل الحضري بالشلف."
        )}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="section-heading-rule font-display text-2xl font-extrabold text-primary">
              {t("Cadre juridique & statut EPIC", "الإطار القانوني وصفة المؤسسة العمومية ذات الطابع الصناعي والتجاري")}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {t(
                `${SITE_BRAND.name} est un établissement public à caractère industriel et commercial (EPIC), dont la mission est déterminée au cahier des charges de sujétions de service public annexé au décret exécutif N° 10-91 du 14 Mars 2010 fixant le statut type de l'établissement public de transport urbain et suburbain et le décret exécutif N° 10-92 du 14 Mars 2010 portant création d'établissements publics de transport urbain et suburbain.`,
                `${SITE_BRAND.name} مؤسسة عمومية ذات طابع صناعي وتجاري، تخضع للمرسومين التنفيذيين رقم 10-91 ورقم 10-92 المؤرخين في 14 مارس 2010.`
              )}
            </p>
            <h3 className="pt-3 font-display text-xl font-bold text-primary">
              {t("Nos missions principales", "المهام الرئيسية")}
            </h3>
            <ul className="space-y-3">
              {missions.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-azure" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-5 lg:col-span-5">
            <img
              src={SITE_BRAND.fleetPhotoUrl}
              alt={t("Parc de bus E.T.U.C Chlef", "أسطول حافلات مؤسسة النقل الحضري بالشلف")}
              className="w-full rounded-2xl border border-border object-cover shadow-md"
            />
            <div className="grid grid-cols-2 gap-3">
              {KEY_STATS.map((stat) => (
                <div key={stat.id} className="rounded-xl border border-border bg-surface p-4">
                  <p className="font-display text-xl font-extrabold text-primary">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{t(stat.labelFr, stat.labelAr)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}