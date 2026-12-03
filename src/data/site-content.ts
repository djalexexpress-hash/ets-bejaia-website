import etucLogoAsset from "@/assets/etuc-chlef-logo.jpeg.asset.json";
import etucHeroHeaderAsset from "@/assets/etuc-hero-header.jpeg.asset.json";
import etucYutongBusAsset from "@/assets/etuc-yutong-bus.jpg.asset.json";
import etucFleetLineupAsset from "@/assets/etuc-fleet-lineup.jpg.asset.json";

export const SITE_BRAND = {
  name: "E.T.U.C CHLEF",
  arabicLabel: "المؤسسة العمومية للنقل الحضري بالشلف",
  taglineFr: "Établissement Public de Transport Urbain et Suburbain de la wilaya de Chlef",
  taglineEn: "Public Urban & Suburban Transport Establishment of Chlef",
  logoUrl: etucLogoAsset.url,
  heroHeaderUrl: etucHeroHeaderAsset.url,
  yutongBusUrl: etucYutongBusAsset.url,
  fleetPhotoUrl: etucFleetLineupAsset.url,
  ministryUrl: "https://mt.gov.dz/",
  facebookUrl: "https://www.facebook.com/",
  twitterUrl: "https://twitter.com/",
  youtubeUrl: "https://www.youtube.com/",
  phone: "+213 (0) 27 XX XX XX",
  email: "contact@etuc-chlef.dz",
  addressFr: "Zone Industrielle, 02000 Chlef, Algérie",
  addressEn: "Industrial Zone, 02000 Chlef, Algeria",
  copyrightYear: "2026",
};

export const HERO_SLIDES = [
  {
    id: "slide-1",
    image: etucHeroHeaderAsset.url,
    isPoster: true,
    headlineFr: "E.T.U.C CHLEF — ENSEMBLE POUR UN TRANSPORT URBAIN MEILLEUR",
    headlineEn: "E.T.U.C CHLEF — TOGETHER FOR BETTER URBAN TRANSIT",
    subFr: "La protection de nos bus est notre responsabilité à tous.",
    subEn: "Protecting our buses is everyone's responsibility.",
  },
  {
    id: "slide-2",
    image: etucYutongBusAsset.url,
    isPoster: false,
    headlineFr: "VOTRE PARTENAIRE DE TRANSPORT",
    headlineEn: "YOUR TRANSPORT PARTNER",
    subFr: "Transport urbain et suburbain fiable au service des citoyens de la wilaya de Chlef.",
    subEn: "Reliable urban and suburban public transit serving Chlef daily.",
  },
  {
    id: "slide-3",
    image: etucFleetLineupAsset.url,
    isPoster: false,
    headlineFr: "UNE FLOTTE MODERNE ET RÉGULIÈRE",
    headlineEn: "A MODERN & RELIABLE FLEET",
    subFr: "Des bus entretenus quotidiennement pour un trajet confortable et sécurisé.",
    subEn: "Daily maintained buses delivering safe and comfortable journeys.",
  },
] as const;

export const KEY_STATS = [
  { id: "buses", value: "44", labelFr: "Nombre de bus", labelEn: "Number of buses" },
  { id: "lines", value: "5", labelFr: "Nombre de lignes", labelEn: "Number of lines" },
  { id: "seats", value: "100 places/bus", labelFr: "Nombre de places offertes", labelEn: "Capacity per bus" },
  { id: "passengers", value: "+ 7 millions", labelFr: "Nombre de voyageurs transportés", labelEn: "Passengers carried" },
] as const;

export const SERVICES_LIST = [
  {
    id: "transport",
    icon: "bus" as const,
    titleFr: "Transport public de voyageurs",
    titleEn: "Public passenger transport",
    descFr: "Desserte urbaine et suburbaine quotidienne assurée sur 5 lignes régulières avec des tarifs accessibles.",
    descEn: "Daily urban and suburban service across 5 regular lines at affordable fares.",
  },
  {
    id: "publicite",
    icon: "megaphone" as const,
    titleFr: "Location d'espaces publicitaires sur les bus",
    titleEn: "Bus advertising space rental",
    descFr: "Habillez nos véhicules pour offrir une visibilité mobile maximale à vos campagnes à travers toute la ville.",
    descEn: "Brand our fleet exteriors for high-impact mobile visibility across the city.",
  },
  {
    id: "parking",
    icon: "parking" as const,
    titleFr: "Location Parking pour les tiers",
    titleEn: "Third-party parking rental",
    descFr: "Stationnement sécurisé au sein de notre parc pour véhicules lourds, utilitaires et flottes partenaires.",
    descEn: "Secure depot parking for commercial vehicles, heavy trucks, and partner fleets.",
  },
  {
    id: "location-bus",
    icon: "key" as const,
    titleFr: "Location de bus avec chauffeur",
    titleEn: "Bus charter with driver",
    descFr: "Mise à disposition de bus avec chauffeurs expérimentés pour entreprises, universités, associations et événements.",
    descEn: "Chartered buses with experienced drivers for companies, universities, and events.",
  },
] as const;

export interface TransitLine {
  id: string;
  code: string;
  nameFr: string;
  nameEn: string;
  terminusA: string;
  terminusB: string;
  firstBus: string;
  lastBus: string;
  frequency: string;
  stops: string[];
}

export const TRANSIT_LINES: TransitLine[] = [
  {
    id: "ligne-1",
    code: "Ligne 1",
    nameFr: "Gare Routière — Centre-Ville — Hay Bensouna",
    nameEn: "Bus Station — City Center — Hay Bensouna",
    terminusA: "Gare Routière de Chlef",
    terminusB: "Hay Bensouna",
    firstBus: "06:00",
    lastBus: "20:00",
    frequency: "15 min",
    stops: ["Gare Routière", "Place de la Solidarité", "Centre-Ville Chlef", "Hay El Nasr", "Hay Bensouna"],
  },
  {
    id: "ligne-2",
    code: "Ligne 2",
    nameFr: "Centre-Ville — Pôle Universitaire Ouled Fares",
    nameEn: "City Center — Ouled Fares University Campus",
    terminusA: "Centre-Ville Chlef",
    terminusB: "Université Hassiba Benbouali",
    firstBus: "06:15",
    lastBus: "19:45",
    frequency: "20 min",
    stops: ["Centre-Ville", "Hay Es-Salam", "Hay Chorfa", "Carrefour Ouled Fares", "Université Hassiba Benbouali"],
  },
  {
    id: "ligne-3",
    code: "Ligne 3",
    nameFr: "Chettia — Centre-Ville — Gare Routière",
    nameEn: "Chettia — City Center — Bus Station",
    terminusA: "Chettia",
    terminusB: "Gare Routière",
    firstBus: "06:00",
    lastBus: "19:30",
    frequency: "20 min",
    stops: ["Chettia Centre", "Cité Nouvelle", "Pont de l'Oued", "Centre-Ville Chlef", "Gare Routière"],
  },
  {
    id: "ligne-4",
    code: "Ligne 4",
    nameFr: "Ouled Mohamed — Hôpital — Hay Salem",
    nameEn: "Ouled Mohamed — Hospital — Hay Salem",
    terminusA: "Ouled Mohamed",
    terminusB: "Hay Salem",
    firstBus: "06:30",
    lastBus: "19:30",
    frequency: "25 min",
    stops: ["Ouled Mohamed", "Hôpital Sœurs Bedj", "Centre-Ville", "Hay El Houria", "Hay Salem"],
  },
  {
    id: "ligne-5",
    code: "Ligne 5",
    nameFr: "Oued Sly — Zone Industrielle — Centre-Ville",
    nameEn: "Oued Sly — Industrial Zone — City Center",
    terminusA: "Oued Sly",
    terminusB: "Centre-Ville Chlef",
    firstBus: "06:15",
    lastBus: "20:00",
    frequency: "20 min",
    stops: ["Oued Sly", "Zone Industrielle", "Cité 1er Novembre", "Gare Ferroviaire", "Centre-Ville Chlef"],
  },
];

export const ANNEX_TARIFFS = [
  {
    serviceFr: "Habillage publicitaire latéral (bus)",
    serviceEn: "Side bus advertising wrap",
    unitFr: "Par bus / mois",
    unitEn: "Per bus / month",
    price: "Sur devis",
  },
  {
    serviceFr: "Habillage publicitaire intégral (bus)",
    serviceEn: "Full bus advertising wrap",
    unitFr: "Par bus / trimestre",
    unitEn: "Per bus / quarter",
    price: "Sur devis",
  },
  {
    serviceFr: "Location parking sécurisé (véhicule léger / utilitaire)",
    serviceEn: "Secure depot parking (light / utility vehicle)",
    unitFr: "Forfait mensuel",
    unitEn: "Monthly rate",
    price: "Sur devis",
  },
  {
    serviceFr: "Location de bus avec chauffeur (urbain / suburbain)",
    serviceEn: "Bus rental with driver (urban / suburban)",
    unitFr: "Demi-journée ou journée",
    unitEn: "Half-day or full-day",
    price: "Sur devis",
  },
] as const;

export const TENDERS_LIST = [
  {
    ref: "AO-01/2026",
    date: "18 Février 2026",
    statusFr: "En cours",
    statusEn: "Open",
    titleFr: "Acquisition de pièces de rechange et pneumatiques pour le parc bus",
    titleEn: "Procurement of spare parts and tires for the bus fleet",
  },
  {
    ref: "AO-02/2026",
    date: "04 Mars 2026",
    statusFr: "En cours",
    statusEn: "Open",
    titleFr: "Maintenance préventive et fourniture de lubrifiants pour les véhicules de transport",
    titleEn: "Preventive maintenance and lubricants supply for transit vehicles",
  },
  {
    ref: "CON-03/2026",
    date: "12 Janvier 2026",
    statusFr: "Attribué",
    statusEn: "Awarded",
    titleFr: "Fourniture de supports de signalétique et d'affichage aux arrêts de bus",
    titleEn: "Supply of bus stop signage and schedule displays",
  },
] as const;

export const NEWS_ITEMS = [
  {
    id: "actu-1",
    date: "10 Mars 2026",
    titleFr: "Renforcement des dessertes universitaires aux heures de pointe",
    titleEn: "Reinforced university bus service during peak hours",
    excerptFr: "Des rotations supplémentaires sont déployées vers le pôle universitaire de Ouled Fares et Hay Salem afin d'améliorer le confort des étudiants.",
    excerptEn: "Additional trips have been scheduled toward the Ouled Fares and Hay Salem campuses for student comfort.",
    image: etucFleetLineupAsset.url,
  },
  {
    id: "actu-2",
    date: "22 Février 2026",
    titleFr: "Campagne de sensibilisation : « La protection de nos bus est notre responsabilité à tous »",
    titleEn: "Awareness campaign: Protecting our buses is everyone's responsibility",
    excerptFr: "L'E.T.U.C Chlef lance une campagne citoyenne pour préserver le patrimoine public et garantir des trajets sûrs à tous les usagers.",
    excerptEn: "E.T.U.C Chlef launches a civic campaign to protect public fleet assets and ensure safe journeys.",
    image: etucHeroHeaderAsset.url,
  },
  {
    id: "actu-3",
    date: "05 Février 2026",
    titleFr: "Mise en service des nouveaux bus urbains sur le réseau de Chlef",
    titleEn: "New urban buses deployed across the Chlef network",
    excerptFr: "Nos nouveaux bus Yutong modernes assurent désormais des rotations régulières avec un meilleur confort et accessibilité PMR.",
    excerptEn: "Our new modern Yutong buses now operate regular trips with improved comfort and accessibility.",
    image: etucYutongBusAsset.url,
  },
] as const;

export const GALLERY_PHOTOS = [
  {
    id: "gal-1",
    src: etucHeroHeaderAsset.url,
    titleFr: "Campagne citoyenne E.T.U.C Chlef",
    titleEn: "E.T.U.C Chlef civic campaign",
    categoryFr: "Communication",
    categoryEn: "Campaign",
  },
  {
    id: "gal-2",
    src: etucYutongBusAsset.url,
    titleFr: "Bus urbain Yutong E.T.U.C Chlef",
    titleEn: "E.T.U.C Chlef Yutong urban bus",
    categoryFr: "Flotte",
    categoryEn: "Fleet",
  },
  {
    id: "gal-3",
    src: etucFleetLineupAsset.url,
    titleFr: "Alignement de la flotte au parc E.T.U.C",
    titleEn: "Fleet lineup at the E.T.U.C depot",
    categoryFr: "Parc & Exploitation",
    categoryEn: "Depot & Operations",
  },
] as const;