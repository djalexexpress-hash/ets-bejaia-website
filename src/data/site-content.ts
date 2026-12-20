import etucLogoAsset from "@/assets/etuc-chlef-logo.jpeg.asset.json";
import etucHeroHeaderAsset from "@/assets/etuc-hero-header.jpeg.asset.json";
import etucYutongBusAsset from "@/assets/etuc-yutong-bus.jpg.asset.json";
import etucFleetLineupAsset from "@/assets/etuc-fleet-lineup.jpg.asset.json";
import etucBusQuartierPortraitAsset from "@/assets/etuc-bus-quartier-portrait.jpeg.asset.json";
import etucBusQuartierArriveeAsset from "@/assets/etuc-bus-quartier-arrivee.jpeg.asset.json";
import etucBusAgentsAsset from "@/assets/etuc-bus-agents.jpeg.asset.json";
import etucBusDesserteQuartierAsset from "@/assets/etuc-bus-desserte-quartier.jpeg.asset.json";
import etucBusArretQuartierAsset from "@/assets/etuc-bus-arret-quartier.jpeg.asset.json";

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
  phone: "+213 20 64 26 83",
  email: "etucchlef@gmail.com",
  addressFr: "Cité des fonctionnaires, bloc C05, Chlef, Algérie, 02000",
  addressAr: "حي الموظفين، العمارة C05، الشلف، الجزائر، 02000",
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
    descFr: "Une campagne de sensibilisation pour rappeler que la protection des bus est l’affaire de tous.",
    descAr: "حملة توعوية تذكّر بأن حماية الحافلات مسؤولية مشتركة بين الجميع.",
    categoryFr: "Communication",
    categoryAr: "حملات",
  },
  {
    id: "gal-2",
    src: etucYutongBusAsset.url,
    titleFr: "Bus urbain Yutong E.T.U.C Chlef",
    titleAr: "حافلة يوتونغ الحضرية لمؤسسة النقل الحضري بالشلف",
    descFr: "Un aperçu des bus Yutong qui assurent les déplacements urbains et suburbains à Chlef.",
    descAr: "لمحة عن حافلات يوتونغ التي تؤمّن التنقلات الحضرية وشبه الحضرية في الشلف.",
    categoryFr: "Flotte",
    categoryAr: "الأسطول",
  },
  {
    id: "gal-3",
    src: etucFleetLineupAsset.url,
    titleFr: "Alignement de la flotte au parc E.T.U.C",
    titleAr: "اصطفاف الأسطول في حظيرة المؤسسة",
    descFr: "La flotte est rassemblée au parc pour les opérations d’entretien et de préparation des services.",
    descAr: "يتم تجميع الأسطول في الحظيرة لإجراء عمليات الصيانة والتحضير للخدمة.",
    categoryFr: "Parc & Exploitation",
    categoryAr: "الحظيرة والاستغلال",
  },
  {
    id: "gal-4",
    src: etucBusQuartierPortraitAsset.url,
    titleFr: "Au cœur des quartiers",
    titleAr: "في قلب الأحياء",
    descFr: "Un bus de l’E.T.U.C Chlef circule dans une rue résidentielle pour rapprocher le service des habitants.",
    descAr: "حافلة تابعة لمؤسسة النقل الحضري بالشلف تسير في شارع سكني لتقريب الخدمة من المواطنين.",
    categoryFr: "Desserte urbaine",
    categoryAr: "النقل الحضري",
  },
  {
    id: "gal-5",
    src: etucBusQuartierArriveeAsset.url,
    titleFr: "Les bus au quotidien",
    titleAr: "الحافلات في الخدمة اليومية",
    descFr: "Un moment du service quotidien, avec un bus aux couleurs de l’entreprise dans un quartier de Chlef.",
    descAr: "لقطة من الخدمة اليومية لحافلة تحمل ألوان المؤسسة في أحد أحياء الشلف.",
    categoryFr: "Vie du réseau",
    categoryAr: "يوميات الشبكة",
  },
  {
    id: "gal-6",
    src: etucBusAgentsAsset.url,
    titleFr: "Aux côtés des voyageurs",
    titleAr: "إلى جانب المسافرين",
    descFr: "Un bus en desserte urbaine, avec des agents présents à proximité pour accompagner le fonctionnement du service.",
    descAr: "حافلة في خدمة حضرية مع تواجد أعوان المؤسسة بالقرب منها لمرافقة سير العمل.",
    categoryFr: "Équipes & service",
    categoryAr: "الأعوان والخدمة",
  },
  {
    id: "gal-7",
    src: etucBusDesserteQuartierAsset.url,
    titleFr: "Relier les quartiers",
    titleAr: "ربط أحياء الشلف",
    descFr: "Les lignes urbaines contribuent à relier les zones résidentielles et à faciliter les déplacements des voyageurs.",
    descAr: "تساهم الخطوط الحضرية في ربط المناطق السكنية وتسهيل تنقلات المسافرين.",
    categoryFr: "Desserte urbaine",
    categoryAr: "النقل الحضري",
  },
  {
    id: "gal-8",
    src: etucBusArretQuartierAsset.url,
    titleFr: "Une flotte présente sur le terrain",
    titleAr: "أسطول حاضر ميدانياً",
    descFr: "Cette photo illustre la présence des bus de l’E.T.U.C Chlef sur le réseau et leur contact direct avec les usagers.",
    descAr: "توضح هذه الصورة حضور حافلات المؤسسة عبر الشبكة واتصالها المباشر بالمسافرين.",
    categoryFr: "Vie du réseau",
    categoryAr: "يوميات الشبكة",
  },
] as const;