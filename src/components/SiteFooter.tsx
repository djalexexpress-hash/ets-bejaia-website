import { Link } from "@tanstack/react-router";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { SITE_BRAND } from "@/data/site-content";
import { useLanguage } from "@/components/LanguageContext";
import { SiteLogo } from "@/components/SiteHeader";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="bg-navy-deep text-navy-deep-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <div className="inline-block rounded-lg bg-background px-3 py-2">
            <SiteLogo compact />
          </div>
          <p className="text-sm leading-relaxed text-navy-deep-foreground/80">
            {t(
              `${SITE_BRAND.name} est l'établissement public de transport urbain et suburbain de la wilaya de Chlef.`,
              `${SITE_BRAND.name} is the public urban and suburban transport establishment of the wilaya of Chlef.`
            )}
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-deep-foreground">
            {t("Navigation", "Navigation")}
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-navy-deep-foreground/80">
            <Link to="/" className="hover:text-navy-deep-foreground hover:underline">
              {t("Accueil", "Home")}
            </Link>
            <Link to="/appels-doffres" className="hover:text-navy-deep-foreground hover:underline">
              {t("Appels d'offres", "Tenders")}
            </Link>
            <Link to="/presentation" className="hover:text-navy-deep-foreground hover:underline">
              {t("Présentation", "About")}
            </Link>
            <Link to="/emploi" className="hover:text-navy-deep-foreground hover:underline">
              {t("Emploi", "Jobs")}
            </Link>
            <Link to="/actualite" className="hover:text-navy-deep-foreground hover:underline">
              {t("Actualité", "News")}
            </Link>
            <Link to="/notre-reseau" className="hover:text-navy-deep-foreground hover:underline">
              {t("Le réseau", "Network")}
            </Link>
            <Link to="/galerie" className="hover:text-navy-deep-foreground hover:underline">
              {t("Galerie", "Gallery")}
            </Link>
            <Link to="/nos-services" className="hover:text-navy-deep-foreground hover:underline">
              {t("Nos services", "Services")}
            </Link>
            <Link to="/auth" className="hover:text-navy-deep-foreground hover:underline">
              {t("Espace membres", "Members area")}
            </Link>
            <Link to="/contact" className="hover:text-navy-deep-foreground hover:underline">
              {t("Contact", "Contact")}
            </Link>
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-deep-foreground">
            {t("Contact", "Contact")}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-navy-deep-foreground/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-brand" />
              <span>{t(SITE_BRAND.addressFr, SITE_BRAND.addressEn)}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-emerald-brand" />
              <span>{SITE_BRAND.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-emerald-brand" />
              <span>{SITE_BRAND.email}</span>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-deep-foreground">
            {t("Suivez-nous", "Follow us")}
          </h3>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={SITE_BRAND.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-navy-deep-foreground/20 px-3 py-1.5 text-xs font-semibold hover:bg-navy-deep-foreground/10"
            >
              Facebook
            </a>
            <a
              href={SITE_BRAND.twitterUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-navy-deep-foreground/20 px-3 py-1.5 text-xs font-semibold hover:bg-navy-deep-foreground/10"
            >
              Twitter / X
            </a>
            <a
              href={SITE_BRAND.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-navy-deep-foreground/20 px-3 py-1.5 text-xs font-semibold hover:bg-navy-deep-foreground/10"
            >
              YouTube
            </a>
          </div>
          <a
            href={SITE_BRAND.ministryUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-deep-foreground/90 underline underline-offset-4 hover:text-navy-deep-foreground"
          >
            {t("Site web du ministère des transports", "Ministry of Transport website")}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="border-t border-navy-deep-foreground/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-navy-deep-foreground/70 sm:flex-row sm:px-6 lg:px-8">
          <p>
            {SITE_BRAND.name} | © {SITE_BRAND.copyrightYear}
          </p>
          <p>{t("Transport Urbain et Suburbain — Wilaya de Chlef", "Urban & Suburban Transit — Wilaya of Chlef")}</p>
        </div>
      </div>
    </footer>
  );
}