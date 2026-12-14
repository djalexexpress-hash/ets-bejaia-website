import { describe, expect, expectTypeOf, it } from "vitest";
import { NETWORK, TRANSIT_LINES } from "@/data/transit-lines";

describe("Réseau ETUC fourni par l’utilisateur", () => {
  it("accepte les deux correspondances arabes dans les données d’entrée", () => {
    expectTypeOf<typeof import("@/data/transit-lines")>().toMatchTypeOf<{
      TRANSIT_LINES: { correspondenceAr: string }[];
    }>();
    const railwayLines = TRANSIT_LINES.filter((item) => item.correspondenceFr === "Gare ferroviaire");
    expect(railwayLines).toHaveLength(8);
    expect(railwayLines.map((item) => item.correspondenceAr)).toEqual(Array(8).fill("محطة القطار"));
    const essalamLines = TRANSIT_LINES.filter((item) => item.correspondenceFr === "Essalam");
    expect(essalamLines).toHaveLength(4);
    expect(essalamLines.map((item) => item.correspondenceAr)).toEqual(Array(4).fill("السلام"));
  });

  it("utilise les 48 bus et 12 lignes fournis", () => {
    expect(NETWORK.buses).toBe(48);
    expect(NETWORK.lines).toBe(12);
    expect(TRANSIT_LINES).toHaveLength(12);
  });

  it("conserve les horaires de la ligne Ech Chorfa 05-06", () => {
    const line = TRANSIT_LINES.find((item) => item.id === "chorfa-0506");
    expect(line?.firstBus).toBe("06:00");
    expect(line?.lastBus).toBe("19:20");
  });

  it("conserve les horaires de la ligne Sogral — Centre-ville", () => {
    const line = TRANSIT_LINES.find((item) => item.id === "sogral-centre");
    expect(line?.firstBus).toBe("05:00");
    expect(line?.lastBus).toBe("20:00");
  });
});
