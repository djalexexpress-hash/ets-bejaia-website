import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bus,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  MapPin,
  Megaphone,
  ParkingSquare,
  Route as RouteIcon,
  Users,
} from "lucide-react";
import {
  HERO_SLIDES,
  KEY_STATS,
  SERVICES_LIST,
  SITE_BRAND,
  TRANSIT_LINES,
} from "@/data/site-content";
import { useLanguage } from "@/components/LanguageContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E.T.U.C CHLEF – Votre partenaire de transport urbain et suburbain" },
      {
        name: "description",
        content:
          "Découvrez le réseau E.T.U.C Chlef : lignes de bus urbains et suburbains, horaires, itinéraires, chiffres clés et services.",
      },
      { property: "og:title", content: "E.T.U.C CHLEF – Votre partenaire de transport" },
      {
        property: "og:description",
        content:
          "Établissement public de transport urbain et suburbain de la wilaya de Chlef.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function ServiceIcon({ icon }: { icon: (typeof SERVICES_LIST)[number]["icon"] }) {
  if (icon === "bus") return <Bus className="h-6 w-6" />;
  if (icon === "megaphone") return <Megaphone className="h-6 w-6" />;
  if (icon === "parking") return <ParkingSquare className="h-6 w-6" />;
  return <KeyRound className="h-6 w-6" />;
}

function Index() {
  const { t } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedLineId, setSelectedLineId] = useState(TRANSIT_LINES[0]?.id ?? "ligne-1");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0];
  const activeLine =
    TRANSIT_LINES.find((line) => line.id === selectedLineId) ?? TRANSIT_LINES[0];

  const prevSlide = () =>
    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <div>
      {/* 1. Bannière / Carrousel d'en-tête */}
      <section className="relative w-full overflow-hidden bg-navy-deep">
        {currentSlide.isPoster ? (
          <div className="relative flex w-full items-center justify-center overflow-hidden">
            <img
              src={currentSlide.image}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-35 blur-2xl sm:block"
            />
            <h1 className="sr-only">
              {t(currentSlide.headlineFr, currentSlide.headlineEn)}
            </h1>
            <img
              src={currentSlide.image}
              alt={t(currentSlide.headlineFr, currentSlide.headlineEn)}
              className="relative z-10 max-h-[580px] w-full object-contain"
            />
          </div>
        ) : (
          <div className="relative h-[380px] w-full sm:h-[480px] lg:h-[580px]">
            <img
              src={currentSlide.image}
              alt={t(currentSlide.headlineFr, currentSlide.headlineEn)}
              className="h-full w-full object-cover object-center transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/30 via-transparent to-navy-deep/20" />
            <div className="absolute inset-y-0 left-0 flex w-full items-center">
              <div className="hero-chevron-band w-[88%] max-w-2xl py-8 pl-6 pr-16 sm:w-[70%] sm:py-12 sm:pl-12 sm:pr-24 lg:pl-20">
                <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-primary sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
                  {t(currentSlide.headlineFr, currentSlide.headlineEn)}
                </h1>
                <p className="mt-2.5 max-w-md text-sm font-medium text-foreground/85 sm:text-base">
                  {t(currentSlide.subFr, currentSlide.subEn)}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={prevSlide}
          aria-label={t("Diapositive précédente", "Previous slide")}
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/85 text-primary shadow-md transition-colors hover:bg-background"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label={t("Diapositive suivante", "Next slide")}
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/85 text-primary shadow-md transition-colors hover:bg-background"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="relative z-20 flex items-center justify-center gap-2 bg-navy-deep/95 py-2.5">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all ${
                idx === slideIdx ? "w-8 bg-amber-brand" : "w-2.5 bg-navy-deep-foreground/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. ETUS BÉJAIA EN CHIFFRE & EN IMAGE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="section-heading-rule font-display text-2xl font-extrabold uppercase tracking-tight text-primary sm:text-3xl">
              {t(
                `${SITE_BRAND.name} EN CHIFFRE & EN IMAGE`,
                `${SITE_BRAND.name} IN FIGURES & PICTURES`
              )}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              {t(
                `${SITE_BRAND.name} est un établissement public à caractère industriel et commercial (EPIC), dont la mission est déterminée au cahier des charges de sujétions de service public annexé au décret exécutif N° 10-91 du 14 Mars 2010 fixant le statut type de l'établissement public de transport urbain et suburbain et le décret exécutif N° 10-92 du 14 Mars 2010 portant création d'établissements publics de transport urbain et suburbain.`,
                `${SITE_BRAND.name} is a public industrial and commercial establishment (EPIC) created under Executive Decrees No. 10-91 and No. 10-92 of March 14, 2010 to operate urban and suburban public bus services.`
              )}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5">
              {KEY_STATS.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-azure/50"
                >
                  <p className="font-display text-2xl font-extrabold text-primary sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    {t(stat.labelFr, stat.labelEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
              <img
                src={SITE_BRAND.fleetPhotoUrl}
                alt={t("Flotte de bus E.T.U.C Chlef", "E.T.U.C Chlef bus fleet")}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between bg-primary px-5 py-3.5 text-sm text-primary-foreground">
                <span className="font-semibold">
                  {t("Service public de proximité", "Daily civic transit")}
                </span>
                <Link
                  to="/presentation"
                  className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-90"
                >
                  {t("En savoir plus", "Learn more")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NOS SERVICES */}
      <section className="border-y border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="section-heading-rule font-display text-2xl font-extrabold uppercase tracking-tight text-primary sm:text-3xl">
                {t("NOS SERVICES", "OUR SERVICES")}
              </h2>
              <p className="mt-4 max-w-2xl text-base text-muted-foreground">
                {t(
                  "Au-delà du transport public de voyageurs, l'établissement propose des prestations dédiées aux entreprises et partenaires.",
                  "Alongside passenger transport, we provide commercial services tailored to businesses and institutions."
                )}
              </p>
            </div>
            <Link
              to="/nos-services"
              className="inline-flex items-center gap-2 self-start rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:self-auto"
            >
              {t("Tous nos services", "All services")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES_LIST.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-azure/50 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ServiceIcon icon={service.icon} />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-primary">
                  {t(service.titleFr, service.titleEn)}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {t(service.descFr, service.descEn)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PLAN DE LIGNES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="section-heading-rule font-display text-2xl font-extrabold uppercase tracking-tight text-primary sm:text-3xl">
              {t("PLAN DE LIGNES", "LINE NETWORK")}
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground">
              {t(
                "Actuellement, l'entreprise dispose d'une flotte de 34 bus en service pour assurer un service permanent à ses clients répartis sur 5 lignes.",
                "Currently, the company operates a fleet of 34 active buses providing continuous daily service across 5 lines."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/horaires"
              className="inline-flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface"
            >
              <Clock className="h-4 w-4" />
              {t("Voir les horaires", "View timetables")}
            </Link>
            <Link
              to="/itineraires"
              className="inline-flex items-center gap-2 rounded-lg bg-azure px-4 py-2 text-sm font-semibold text-azure-foreground transition-colors hover:bg-azure/90"
            >
              <RouteIcon className="h-4 w-4" />
              {t("Itinéraires complets", "Full routes")}
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {TRANSIT_LINES.map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => setSelectedLineId(line.id)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                activeLine?.id === line.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "border border-border bg-surface text-primary hover:bg-accent"
              }`}
            >
              {line.code}
            </button>
          ))}
        </div>

        {activeLine && (
          <div className="mt-6 grid gap-6 rounded-2xl border border-border bg-card p-6 shadow-xs lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-emerald-brand px-3 py-1 text-xs font-bold uppercase text-primary-foreground">
                  {activeLine.code}
                </span>
                <h3 className="font-display text-xl font-bold text-primary">
                  {t(activeLine.nameFr, activeLine.nameEn)}
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-surface p-4 text-sm">
                <div>
                  <span className="block text-xs text-muted-foreground">
                    {t("Premier départ", "First bus")}
                  </span>
                  <strong className="font-display text-base text-primary">
                    {activeLine.firstBus}
                  </strong>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground">
                    {t("Dernier départ", "Last bus")}
                  </span>
                  <strong className="font-display text-base text-primary">
                    {activeLine.lastBus}
                  </strong>
                </div>
                <div>
                  <span className="block text-xs text-muted-foreground">
                    {t("Fréquence", "Frequency")}
                  </span>
                  <strong className="font-display text-base text-primary">
                    {activeLine.frequency}
                  </strong>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {t("Arrêts principaux", "Main stops")}
                </h4>
                <ol className="mt-3 flex flex-wrap items-center gap-2">
                  {activeLine.stops.map((stop, idx) => (
                    <li key={stop} className="inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground">
                        <MapPin className="h-3.5 w-3.5 text-azure" />
                        {stop}
                      </span>
                      {idx < activeLine.stops.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-dashed border-azure/40 bg-surface p-6 lg:col-span-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-azure text-azure-foreground">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-primary">
                    {t("Carte du réseau", "Network map")}
                  </h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t(
                      "Emplacement prêt pour votre carte officielle du plan de lignes.",
                      "Slot ready for your official transit network map image."
                    )}
                  </p>
                </div>
              </div>
              <div className="mt-5 overflow-hidden rounded-lg border border-border">
                <img
                  src={SITE_BRAND.yutongBusUrl}
                  alt={t("Aperçu du réseau de lignes", "Network lines preview")}
                  className="h-36 w-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
