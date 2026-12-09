export type TransitLine = {
  id: string;
  code: string;
  nameFr: string;
  nameAr: string;
  terminusA: string;
  terminusB: string;
  firstBus: string;
  lastBus: string;
  frequency: string;
  stops: string[];
  correspondenceFr: string;
  correspondenceAr: string;
};

export const NETWORK = {
  lines: 12,
  buses: 48,
} as const;

type LineInput = {
  id: string;
  originFr: string;
  originAr: string;
  destinationFr: string;
  destinationAr: string;
  firstBus: string;
  lastBus: string;
  correspondenceFr: "Essalam" | "Gare ferroviaire";
  correspondenceAr: "السلام" | "Railway station";
};

function line(index: number, input: LineInput): TransitLine {
  return {
    id: input.id,
    code: `Ligne ${index}`,
    nameFr: `${input.originFr} — ${input.destinationFr}`,
    nameAr: `${input.originAr} — ${input.destinationAr}`,
    terminusA: input.originFr,
    terminusB: input.destinationFr,
    firstBus: input.firstBus,
    lastBus: input.lastBus,
    frequency: "À confirmer",
    stops: [input.originFr, input.destinationFr],
    correspondenceFr: input.correspondenceFr,
    correspondenceAr: input.correspondenceAr,
  };
}

export const TRANSIT_LINES: TransitLine[] = [
  line(1, { id: "lalla-ouda", originFr: "Lalla Ouda El Hassania", originAr: "لالة عودة الحسانية", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceAr: "السلام" }),
  line(2, { id: "chorfa-0506", originFr: "Ech Chorfa 05-06", originAr: "الشرفة 05-06", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(3, { id: "moussalahah", originFr: "El Moussalahah", originAr: "المصالحة", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceAr: "السلام" }),
  line(4, { id: "radar", originFr: "Le Radar", originAr: "الرادار", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceAr: "السلام" }),
  line(5, { id: "bradai", originFr: "El Bradai", originAr: "البرادعي", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(6, { id: "adl", originFr: "Adl El Hassania", originAr: "عدل الحسانية", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(7, { id: "sogral-centre", originFr: "Sogral", originAr: "سوقرال", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "05:00", lastBus: "20:00", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(8, { id: "taqaqra", originFr: "Taqaqra", originAr: "تقاقرة", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(9, { id: "chorfa-712", originFr: "Ech Chorfa 712", originAr: "الشرفة 712", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(10, { id: "kafafsa", originFr: "El Kafafsa", originAr: "الكفافسة", destinationFr: "Centre-ville", destinationAr: "وسط المدينة", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceAr: "السلام" }),
  line(11, { id: "tenes-sogral", originFr: "Ténès", originAr: "تنس", destinationFr: "Sogral", destinationAr: "سوقرال", firstBus: "05:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
  line(12, { id: "oued-sly-sogral", originFr: "Oued Sly", originAr: "وادي سلي", destinationFr: "Sogral", destinationAr: "سوقرال", firstBus: "05:30", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceAr: "محطة القطار" }),
];
