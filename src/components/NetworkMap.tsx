import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageContext";
import network from "@/data/network-map.json";

declare global {
  interface Window {
    __etucInitMap?: () => void;
    google?: any;
  }
}

let loader: Promise<void> | null = null;
function loadMaps(): Promise<void> {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    const env = import.meta.env as Record<string, string | undefined>;
    window.__etucInitMap = () => resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"]}&loading=async&callback=__etucInitMap&language=fr&region=DZ&channel=${env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"]}`;
    script.async = true;
    script.onerror = () => reject(new Error("maps"));
    document.head.appendChild(script);
  });
  return loader;
}

export function NetworkMap() {
  const { t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const linesRef = useRef<any[]>([]);
  const [selected, setSelected] = useState<string>("all");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadMaps()
      .then(() => {
        if (cancelled || !ref.current) return;
        const g = window.google.maps;
        const map = new g.Map(ref.current, { center: { lat: 36.165, lng: 1.335 }, zoom: 12, clickableIcons: false, mapTypeControl: false, streetViewControl: false });
        const bounds = new g.LatLngBounds();
        const info = new g.InfoWindow();
        linesRef.current = network.lines.map((line) => {
          const path = line.path.map(([lat, lng]) => ({ lat, lng }));
          path.forEach((p) => bounds.extend(p));
          const poly = new g.Polyline({ map, path, strokeColor: line.color, strokeWeight: 4, strokeOpacity: 0.85 });
          poly.addListener("click", (e: any) => { info.setContent(line.name); info.setPosition(e.latLng); info.open(map); });
          return { id: line.lineId, poly };
        });
        network.stops.forEach((stop) => {
          const marker = new g.Marker({
            map,
            position: { lat: stop.lat, lng: stop.lng },
            title: stop.name,
            icon: { path: g.SymbolPath.CIRCLE, scale: 5, fillColor: "#ffffff", fillOpacity: 1, strokeColor: "#0b3d91", strokeWeight: 2 },
          });
          marker.addListener("click", () => { info.setContent(stop.name); info.open(map, marker); });
        });
        map.fitBounds(bounds);
      })
      .catch(() => setFailed(true));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    linesRef.current.forEach(({ id, poly }) => {
      const on = selected === "all" || selected === id;
      poly.setOptions({ strokeOpacity: on ? 0.9 : 0.12, strokeWeight: selected === id ? 6 : 4, zIndex: selected === id ? 10 : 1 });
    });
  }, [selected]);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
      <h2 className="font-display text-lg font-bold text-primary">{t("Carte du réseau et arrêts de bus", "Network map & bus stops")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t(`${network.lines.length} lignes et ${network.stops.length} arrêts. Cliquez sur un arrêt ou une ligne pour voir son nom.`, `${network.lines.length} lines and ${network.stops.length} stops. Click a stop or line to see its name.`)}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setSelected("all")} className={`rounded-full border px-3 py-1 text-xs font-semibold ${selected === "all" ? "bg-primary text-primary-foreground" : "border-border"}`}>
          {t("Toutes les lignes", "All lines")}
        </button>
        {network.lines.map((line) => (
          <button key={line.lineId} type="button" onClick={() => setSelected(line.lineId)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${selected === line.lineId ? "bg-primary text-primary-foreground" : "border-border"}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: line.color }} />
            {line.name.split(" / ")[1] ?? line.name}
          </button>
        ))}
      </div>
      {failed ? (
        <p className="mt-4 text-sm text-destructive">{t("La carte n’a pas pu être chargée.", "The map could not be loaded.")}</p>
      ) : (
        <div ref={ref} className="mt-4 h-[520px] w-full overflow-hidden rounded-xl bg-surface" />
      )}
    </div>
  );
}
