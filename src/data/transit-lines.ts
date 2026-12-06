export type TransitLine = {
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
  correspondenceFr: string;
  correspondenceEn: string;
};

export const NETWORK = {
  lines: 12,
  buses: 48,
} as const;

type LineInput = {
  id: string;
  originFr: string;
  originEn: string;
  destinationFr: string;
  destinationEn: string;
  firstBus: string;
  lastBus: string;
  correspondenceFr: "Essalam" | "Gare ferroviaire";
  correspondenceEn: "Essalam" | "Railway station";
};

function line(index: number, input: LineInput): TransitLine {
  return {
    id: input.id,
    code: `Ligne ${index}`,
    nameFr: `${input.originFr} — ${input.destinationFr}`,
    nameEn: `${input.originEn} — ${input.destinationEn}`,
    terminusA: input.originFr,
    terminusB: input.destinationFr,
    firstBus: input.firstBus,
    lastBus: input.lastBus,
    frequency: "À confirmer",
    stops: [input.originFr, input.destinationFr],
    correspondenceFr: input.correspondenceFr,
    correspondenceEn: input.correspondenceEn,
  };
}

export const TRANSIT_LINES: TransitLine[] = [
  line(1, { id: "lalla-ouda", originFr: "Lalla Ouda El Hassania", originEn: "Lalla Ouda El Hassania", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceEn: "Essalam" }),
  line(2, { id: "chorfa-0506", originFr: "Ech Chorfa 05-06", originEn: "Ech Chorfa 05-06", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(3, { id: "moussalahah", originFr: "El Moussalahah", originEn: "El Moussalahah", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceEn: "Essalam" }),
  line(4, { id: "radar", originFr: "Le Radar", originEn: "Le Radar", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceEn: "Essalam" }),
  line(5, { id: "bradai", originFr: "El Bradai", originEn: "El Bradai", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(6, { id: "adl", originFr: "Adl El Hassania", originEn: "Adl El Hassania", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(7, { id: "sogral-centre", originFr: "Sogral", originEn: "Sogral", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "05:00", lastBus: "20:00", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(8, { id: "taqaqra", originFr: "Taqaqra", originEn: "Taqaqra", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(9, { id: "chorfa-712", originFr: "Ech Chorfa 712", originEn: "Ech Chorfa 712", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(10, { id: "kafafsa", originFr: "El Kafafsa", originEn: "El Kafafsa", destinationFr: "Centre-ville", destinationEn: "City center", firstBus: "06:00", lastBus: "19:20", correspondenceFr: "Essalam", correspondenceEn: "Essalam" }),
  line(11, { id: "tenes-sogral", originFr: "Ténès", originEn: "Ténès", destinationFr: "Sogral", destinationEn: "Sogral", firstBus: "05:00", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
  line(12, { id: "oued-sly-sogral", originFr: "Oued Sly", originEn: "Oued Sly", destinationFr: "Sogral", destinationEn: "Sogral", firstBus: "05:30", lastBus: "19:20", correspondenceFr: "Gare ferroviaire", correspondenceEn: "Railway station" }),
];
