import etucLogoAsset from "@/assets/etuc-chlef-logo.jpeg.asset.json";
import etucHeroHeaderAsset from "@/assets/etuc-hero-header.jpeg.asset.json";
import etucYutongBusAsset from "@/assets/etuc-yutong-bus.jpg.asset.json";
import etucFleetLineupAsset from "@/assets/etuc-fleet-lineup.jpg.asset.json";

export const SITE_BRAND = {
  name: "E.T.U.C CHLEF",
  arabicLabel: "المؤسسة العمومية للنقل الحضري بالشلف",
  taglineFr: "Établissement Public de Transport Urbain et Suburbain de la wilaya de Chlef",
  taglineAr: "المؤسسة العمومية للنقل الحضري وشبه الحضري لولاية الشلف",
  logoUrl: etucLogoAsset.url,
  heroHeaderUrl: etucHeroHeaderAsset.url,
  yutongBusUrl: etucYutongBusAsset.url,
  fleetPhotoUrl: etucFleetLineupAsset.url,
  ministryUrl: "https://mt.gov.dz/",
  facebookUrl: "https://www.facebook.com/profile.php?id=100037756756840",
  twitterUrl: "https://twitter.com/",
  youtubeUrl: "https://www.youtube.com/",
  phone: "+213 (0) 27 XX XX XX",
  email: "contact@etuc-chlef.dz",
  addressFr: "Zone Industrielle, 02000 Chlef, Algérie",
  addressAr: "المنطقة الصناعية، 02000 الشلف، الجزائر",
  copyrightYear: "2026",
};

export const HERO_SLIDES = [
  {
    id: "slide-1",
    image: etucHeroHeaderAsset.url,
    isPoster: true,
    headlineFr: "E.T.U.C CHLEF — ENSEMBLE POUR UN TRANSPORT URBAIN MEILLEUR",
    headlineAr: "E.T.U.C الشلف — معاً من أجل نقل حضري أفضل",
    subFr: "La protection de nos bus est notre responsabilité à tous.",
    subAr: "حماية حافلاتنا مسؤولية الجميع.",
  },
  {
    id: "slide-2",
    image: etucYutongBusAsset.url,
    isPoster: false,
    headlineFr: "VOTRE PARTENAIRE DE TRANSPORT",
    headlineAr: "شريككم في النقل",
    subFr: "Transport urbain et suburbain fiable au service des citoyens de la wilaya de Chlef.",
    subAr: "نقل حضري وشبه حضري موثوق في خدمة مواطني ولاية الشلف يومياً.",
  },
  {
    id: "slide-3",
    image: etucFleetLineupAsset.url,
    isPoster: false,
    headlineFr: "UNE FLOTTE MODERNE ET RÉGULIÈRE",
    headlineAr: "أسطول حديث ومنتظم",
    subFr: "Des bus entretenus quotidiennement pour un trajet confortable et sécurisé.",
    subAr: "حافلات تُصان يومياً لرحلة مريحة وآمنة.",
  },
] as const;

export const KEY_STATS = [
  { id: "buses", value: "48", labelFr: "Nombre de bus", labelAr: "عدد الحافلات" },
  { id: "lines", value: "12", labelFr: "Nombre de lignes", labelAr: "عدد الخطوط" },
  { id: "seats", value: "100 places/bus", labelFr: "Nombre de places offertes", labelAr: "عدد المقاعد المتاحة" },
  { id: "passengers", value: "+ 7 millions", labelFr: "Nombre de voyageurs transportés", labelAr: "عدد المسافرين المنقولين" },
] as const;

export const SERVICES_LIST = [
  {
    id: "transport",
    icon: "bus" as const,
    titleFr: "Transport public de voyageurs",
    titleAr: "النقل العمومي للمسافرين",
    descFr: "Desserte urbaine et suburbaine quotidienne assurée sur 12 lignes régulières avec des tarifs accessibles.",
    descAr: "خدمة حضرية وشبه حضرية يومية عبر 12 خطاً منتظماً بأسعار في متناول الجميع.",
  },
  {
    id: "publicite",
    icon: "megaphone" as const,
    titleFr: "Location d'espaces publicitaires sur les bus",
    titleAr: "تأجير المساحات الإشهارية على الحافلات",
    descFr: "Habillez nos véhicules pour offrir une visibilité mobile maximale à vos campagnes à travers toute la ville.",
    descAr: "زيّنوا حافلاتنا بإعلاناتكم لضمان أقصى ظهور متنقل لحملاتكم عبر المدينة.",
  },
  {
    id: "parking",
    icon: "parking" as const,
    titleFr: "Location Parking pour les tiers",
    titleAr: "تأجير موقف السيارات للغير",
    descFr: "Stationnement sécurisé au sein de notre parc pour véhicules lourds, utilitaires et flottes partenaires.",
    descAr: "توقف آمن في حظيرتنا للمركبات الثقيلة والنفعية وأساطيل الشركاء.",
  },
  {
    id: "location-bus",
    icon: "key" as const,
    titleFr: "Location de bus avec chauffeur",
    titleAr: "تأجير الحافلات مع السائق",
    descFr: "Mise à disposition de bus avec chauffeurs expérimentés pour entreprises, universités, associations et événements.",
    descAr: "توفير حافلات مع سائقين ذوي خبرة للمؤسسات والجامعات والجمعيات والتظاهرات.",
  },
] as const;

export { TRANSIT_LINES } from "@/data/transit-lines";
export type { TransitLine } from "@/data/transit-lines";

export const ANNEX_TARIFFS = [
  {
    serviceFr: "Habillage publicitaire latéral (bus)",
    serviceAr: "تغليف إشهاري جانبي (حافلة)",
    unitFr: "Par bus / mois",
    unitAr: "لكل حافلة / شهر",
    price: "Sur devis",
  },
  {
    serviceFr: "Habillage publicitaire intégral (bus)",
    serviceAr: "تغليف إشهاري كامل (حافلة)",
    unitFr: "Par bus / trimestre",
    unitAr: "لكل حافلة / فصل",
    price: "Sur devis",
  },
  {
    serviceFr: "Location parking sécurisé (véhicule léger / utilitaire)",
    serviceAr: "توقف آمن في الحظيرة (مركبة خفيفة / نفعية)",
    unitFr: "Forfait mensuel",
    unitAr: "اشتراك شهري",
    price: "Sur devis",
  },
  {
    serviceFr: "Location de bus avec chauffeur (urbain / suburbain)",
    serviceAr: "تأجير حافلة مع السائق (حضري / شبه حضري)",
    unitFr: "Demi-journée ou journée",
    unitAr: "نصف يوم أو يوم كامل",
    price: "Sur devis",
  },
] as const;

export const TENDERS_LIST = [
  {
    ref: "AO-01/2026",
    date: "18 Février 2026",
    statusFr: "En cours",
    statusAr: "جارية",
    titleFr: "Acquisition de pièces de rechange et pneumatiques pour le parc bus",
    titleAr: "اقتناء قطع الغيار والإطارات لأسطول الحافلات",
  },
  {
    ref: "AO-02/2026",
    date: "04 Mars 2026",
    statusFr: "En cours",
    statusAr: "جارية",
    titleFr: "Maintenance préventive et fourniture de lubrifiants pour les véhicules de transport",
    titleAr: "الصيانة الوقائية وتوريد زيوت التشحيم لمركبات النقل",
  },
  {
    ref: "CON-03/2026",
    date: "12 Janvier 2026",
    statusFr: "Attribué",
    statusAr: "تم المنح",
    titleFr: "Fourniture de supports de signalétique et d'affichage aux arrêts de bus",
    titleAr: "توريد لوحات الإشارة والإعلان في محطات الحافلات",
  },
] as const;

export const NEWS_ITEMS = [
  {
    id: "actu-1",
    date: "10 Mars 2026",
    titleFr: "Renforcement des dessertes universitaires aux heures de pointe",
    titleAr: "تعزيز النقل الجامعي في ساعات الذروة",
    excerptFr: "Des rotations supplémentaires sont déployées vers le pôle universitaire de Ouled Fares et Hay Salem afin d'améliorer le confort des étudiants.",
    excerptAr: "تمت برمجة رحلات إضافية نحو القطب الجامعي أولاد فارس وحي السلام لراحة الطلبة.",
    image: etucFleetLineupAsset.url,
  },
  {
    id: "actu-2",
    date: "22 Février 2026",
    titleFr: "Campagne de sensibilisation : « La protection de nos bus est notre responsabilité à tous »",
    titleAr: "حملة تحسيسية: حماية حافلاتنا مسؤولية الجميع",
    excerptFr: "L'E.T.U.C Chlef lance une campagne citoyenne pour préserver le patrimoine public et garantir des trajets sûrs à tous les usagers.",
    excerptAr: "تطلق مؤسسة النقل الحضري بالشلف حملة مواطنية للحفاظ على الممتلكات العمومية وضمان رحلات آمنة لجميع المسافرين.",
    image: etucHeroHeaderAsset.url,
  },
  {
    id: "actu-3",
    date: "05 Février 2026",
    titleFr: "Mise en service des nouveaux bus urbains sur le réseau de Chlef",
    titleAr: "دخول حافلات حضرية جديدة الخدمة على شبكة الشلف",
    excerptFr: "Nos nouveaux bus Yutong modernes assurent désormais des rotations régulières avec un meilleur confort et accessibilité PMR.",
    excerptAr: "تؤمّن حافلات يوتونغ الحديثة الجديدة رحلات منتظمة براحة أفضل وسهولة وصول لذوي الاحتياجات الخاصة.",
    image: etucYutongBusAsset.url,
  },
] as const;

export const GALLERY_PHOTOS = [
  {
    id: "gal-1",
    src: etucHeroHeaderAsset.url,
    titleFr: "Campagne citoyenne E.T.U.C Chlef",
    titleAr: "الحملة المواطنية لمؤسسة النقل الحضري بالشلف",
    categoryFr: "Communication",
    categoryAr: "حملات",
  },
  {
    id: "gal-2",
    src: etucYutongBusAsset.url,
    titleFr: "Bus urbain Yutong E.T.U.C Chlef",
    titleAr: "حافلة يوتونغ الحضرية لمؤسسة النقل الحضري بالشلف",
    categoryFr: "Flotte",
    categoryAr: "الأسطول",
  },
  {
    id: "gal-3",
    src: etucFleetLineupAsset.url,
    titleFr: "Alignement de la flotte au parc E.T.U.C",
    titleAr: "اصطفاف الأسطول في حظيرة المؤسسة",
    categoryFr: "Parc & Exploitation",
    categoryAr: "الحظيرة والاستغلال",
  },
] as const;