import { describe, expect, it } from "vitest";
import { NETWORK, TRANSIT_LINES } from "@/data/transit-lines";

describe("Réseau ETUC fourni par l’utilisateur", () => {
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
