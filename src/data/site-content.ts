import heroBusImage from "@/assets/hero-bus-bejaia.jpg";
import fleetStationImage from "@/assets/fleet-station.jpg";

export const SITE_BRAND = {
  name: "ETUS BÉJAÏA",
  arabicLabel: "حافلات بجاية",
  taglineFr: "Établissement Public de Transport Urbain et Suburbain de la wilaya de Béjaïa",
  taglineEn: "Public Urban & Suburban Transport Establishment of Béjaïa",
  logoUrl: null as string | null,
  heroBannerUrl: heroBusImage,
  fleetPhotoUrl: fleetStationImage,
  ministryUrl: "https://mt.gov.dz/",
  facebookUrl: "https://www.facebook.com/etusbejaia.bejaia.5",
  twitterUrl: "https://twitter.com/",
  youtubeUrl: "https://www.youtube.com/",
  phone: "+213 (0) 34 XX XX XX",
  email: "contact@etusbejaia.dz",
  addressFr: "Zone Industrielle, Route de Sétif, 06000 Béjaïa, Algérie",
  addressEn: "Industrial Zone, Sétif Road, 06000 Béjaïa, Algeria",
  copyrightYear: "2026",
};

export const HERO_SLIDES = [
  {
    id: "slide-1",
    image: heroBusImage,
    headlineFr: "VOTRE PARTENAIRE DE TRANSPORT",
    headlineEn: "YOUR TRANSPORT PARTNER",
    subFr: "Transport urbain et suburbain fiable au service des citoyens de la wilaya de Béjaïa.",
    subEn: "Reliable urban and suburban public transit serving Béjaïa daily.",
  },
  {
    id: "slide-2",
    image: fleetStationImage,
    headlineFr: "UNE FLOTTE MODERNE ET RÉGULIÈRE",
    headlineEn: "A MODERN & RELIABLE FLEET",
    subFr: "Des bus entretenus quotidiennement pour un trajet confortable et sécurisé.",
    subEn: "Daily maintained buses delivering safe and comfortable journeys.",
  },
  {
    id: "slide-3",
    image: heroBusImage,
    headlineFr: "5 LIGNES AU CŒUR DE LA WILAYA",
    headlineEn: "5 LINES ACROSS THE WILAYA",
    subFr: "Des dessertes régulières reliant les quartiers, universités et pôles urbains.",
    subEn: "Regular routes connecting neighborhoods, campuses, and urban hubs.",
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
    nameFr: "Gare Routière — Centre-Ville — Port",
    nameEn: "Bus Station — City Center — Port",
    terminusA: "Gare Routière",
    terminusB: "Place Gueydon / Port",
    firstBus: "06:00",
    lastBus: "20:00",
    frequency: "15 min",
    stops: ["Gare Routière", "Sidi Ahmed", "Université Targa Ouzemour", "Aamriw", "Place 1er Novembre", "Port de Béjaïa"],
  },
  {
    id: "ligne-2",
    code: "Ligne 2",
    nameFr: "Ighil Ouazoug — Campus Aboudaou",
    nameEn: "Ighil Ouazoug — Aboudaou Campus",
    terminusA: "Ighil Ouazoug",
    terminusB: "Campus Aboudaou",
    firstBus: "06:15",
    lastBus: "19:45",
    frequency: "20 min",
    stops: ["Ighil Ouazoug", "Ihaddaden", "Cité Somacob", "Boulevard de la Soummam", "Aéroport Soummam", "Campus Aboudaou"],
  },
  {
    id: "ligne-3",
    code: "Ligne 3",
    nameFr: "Oued Ghir — Centre-Ville",
    nameEn: "Oued Ghir — City Center",
    terminusA: "Oued Ghir",
    terminusB: "Centre-Ville",
    firstBus: "06:00",
    lastBus: "19:30",
    frequency: "20 min",
    stops: ["Oued Ghir", "Tala Merkha", "Zone Industrielle", "Quatre Chemins", "Boulevard Amirouche", "Centre-Ville"],
  },
  {
    id: "ligne-4",
    code: "Ligne 4",
    nameFr: "Tichy / Boukhlifa — Gare Routière",
    nameEn: "Tichy / Boukhlifa — Bus Station",
    terminusA: "Tichy",
    terminusB: "Gare Routière",
    firstBus: "06:30",
    lastBus: "19:30",
    frequency: "25 min",
    stops: ["Tichy", "Boukhlifa", "Sidi Ali Lebhar", "Aéroport", "Quatre Chemins", "Gare Routière"],
  },
  {
    id: "ligne-5",
    code: "Ligne 5",
    nameFr: "Sidi Ouali — Targa Ouzemour — Brise de Mer",
    nameEn: "Sidi Ouali — Targa Ouzemour — Brise de Mer",
    terminusA: "Sidi Ouali",
    terminusB: "Brise de Mer",
    firstBus: "06:15",
    lastBus: "20:00",
    frequency: "20 min",
    stops: ["Sidi Ouali", "Dar Djebel", "Targa Ouzemour", "Cité Tobbal", "Hôpital Khellil Amrane", "Brise de Mer"],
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
    excerptFr: "Des rotations supplémentaires sont déployées sur les lignes desservant Targa Ouzemour et Aboudaou afin d'améliorer le confort des étudiants.",
    excerptEn: "Additional trips have been scheduled on routes serving Targa Ouzemour and Aboudaou campuses.",
    image: fleetStationImage,
  },
  {
    id: "actu-2",
    date: "22 Février 2026",
    titleFr: "Campagne de maintenance et contrôle technique de la flotte",
    titleEn: "Fleet maintenance and technical inspection campaign",
    excerptFr: "Nos ateliers techniques poursuivent l'inspection complète des 34 bus en exploitation pour garantir sécurité et ponctualité.",
    excerptEn: "Our technical workshops continue thorough inspections of all 34 active buses to guarantee safety.",
    image: heroBusImage,
  },
  {
    id: "actu-3",
    date: "05 Février 2026",
    titleFr: "Nouveaux espaces publicitaires disponibles sur les bus",
    titleEn: "New bus advertising spaces now available",
    excerptFr: "Les entreprises et annonceurs de la wilaya peuvent désormais réserver leurs campagnes d'affichage mobile auprès de notre service commercial.",
    excerptEn: "Local businesses and advertisers can now book mobile ad campaigns through our commercial office.",
    image: fleetStationImage,
  },
] as const;