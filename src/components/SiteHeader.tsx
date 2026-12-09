import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bus, ChevronDown, Globe, LogOut, Menu, UserRound, X } from "lucide-react";
import { SITE_BRAND } from "@/data/site-content";
import { useLanguage } from "@/components/LanguageContext";
import { useMemberAuth } from "@/components/MemberAuthContext";

export function SiteLogo({ compact = false }: { compact?: boolean }) {
  if (SITE_BRAND.logoUrl) {
    return (
      <div className="flex items-center gap-3">
        <img
          src={SITE_BRAND.logoUrl}
          alt={SITE_BRAND.name}
          className={
            compact
              ? "h-11 w-11 rounded-full object-contain"
              : "h-14 w-14 rounded-full object-contain"
          }
        />
        <div className="leading-tight">
          <span className="font-display block text-base font-extrabold tracking-tight text-primary sm:text-lg">
            {SITE_BRAND.name}
          </span>
          <span className="hidden text-[11px] font-semibold text-muted-foreground sm:block">
            {SITE_BRAND.arabicLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Bus className="h-6 w-6" />
      </div>
      <div className="leading-tight">
        <span className="block text-[11px] font-semibold text-emerald-brand">
          {SITE_BRAND.arabicLabel}
        </span>
        <span className="font-display text-lg font-extrabold tracking-tight text-primary">
          {SITE_BRAND.name}
        </span>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { lang, toggleLang, t } = useLanguage();
  const { user, signOut } = useMemberAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"reseau" | "services" | null>(null);

  const navLinkClass =
    "text-[15px] font-semibold text-primary transition-colors hover:text-azure [&.active]:text-azure";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label={SITE_BRAND.name}>
          <SiteLogo />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          <Link to="/" className={navLinkClass}>
            {t("Accueil", "الرئيسية")}
          </Link>
          <Link to="/presentation" className={navLinkClass}>
            {t("Présentation", "تقديم")}
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("reseau")}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "reseau" ? null : "reseau")}
              className={`${navLinkClass} inline-flex items-center gap-1 py-2`}
              aria-expanded={openMenu === "reseau"}
            >
              {t("Le réseau", "الشبكة")}
              <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === "reseau" && (
              <div className="absolute left-0 top-full w-60 rounded-lg border border-border bg-card py-2 shadow-lg">
                <Link
                  to="/notre-reseau"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 text-sm font-medium text-foreground hover:bg-surface hover:text-azure"
                >
                  {t("Notre réseau", "شبكتنا")}
                </Link>
                <Link
                  to="/horaires"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 text-sm font-medium text-foreground hover:bg-surface hover:text-azure"
                >
                  {t("Horaires", "المواقيت")}
                </Link>
                <Link
                  to="/itineraires"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 text-sm font-medium text-foreground hover:bg-surface hover:text-azure"
                >
                  {t("Itinéraires et plans des lignes", "المسارات ومخططات الخطوط")}
                </Link>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu("services")}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "services" ? null : "services")}
              className={`${navLinkClass} inline-flex items-center gap-1 py-2`}
              aria-expanded={openMenu === "services"}
            >
              {t("Nos services", "خدماتنا")}
              <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === "services" && (
              <div className="absolute left-0 top-full w-60 rounded-lg border border-border bg-card py-2 shadow-lg">
                <Link
                  to="/nos-services"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 text-sm font-medium text-foreground hover:bg-surface hover:text-azure"
                >
                  {t("Nos services", "خدماتنا")}
                </Link>
                <Link
                  to="/tarifs-activites-annexes"
                  onClick={() => setOpenMenu(null)}
                  className="block px-4 py-2 text-sm font-medium text-foreground hover:bg-surface hover:text-azure"
                >
                  {t("Tarifs des activités annexes", "تعريفات الأنشطة الملحقة")}
                </Link>
              </div>
            )}
          </div>

          <Link to="/appels-doffres" className={navLinkClass}>
            {t("Appels d'offres", "المناقصات")}
          </Link>
          <Link to="/emploi" className={navLinkClass}>
            {t("Emploi", "التوظيف")}
          </Link>
          <Link to="/actualite" className={navLinkClass}>
            {t("Actualité", "الأخبار")}
          </Link>
          <Link to="/galerie" className={navLinkClass}>
            {t("Galerie", "معرض الصور")}
          </Link>
          <Link to="/contact" className={navLinkClass}>
            {t("Contact", "اتصل بنا")}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={user ? "/espace-employe" : "/auth"}
            className="hidden items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface lg:inline-flex"
          >
            <UserRound className="h-4 w-4 text-azure" />
            <span className="hidden xl:inline">{user ? t("Mon espace", "فضائي") : t("Espace membres", "فضاء الأعضاء")}</span>
          </Link>
          {user && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="hidden h-9 w-9 items-center justify-center rounded-md border border-border text-primary hover:bg-surface lg:inline-flex"
              aria-label={t("Se déconnecter", "تسجيل الخروج")}
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:bg-accent"
            aria-label={t("Passer en anglais", "التبديل إلى الفرنسية")}
          >
            <Globe className="h-3.5 w-3.5 text-azure" />
            {lang === "fr" ? "EN" : "FR"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-primary lg:hidden"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Accueil", "الرئيسية")}
            </Link>
            <Link to="/presentation" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Présentation", "تقديم")}
            </Link>
            <Link to="/notre-reseau" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Le réseau", "الشبكة")}
            </Link>
            <Link to="/horaires" onClick={() => setMobileOpen(false)} className="rounded-md pl-6 pr-3 py-1.5 text-sm text-muted-foreground hover:bg-surface hover:text-primary">
              {t("Horaires", "المواقيت")}
            </Link>
            <Link to="/itineraires" onClick={() => setMobileOpen(false)} className="rounded-md pl-6 pr-3 py-1.5 text-sm text-muted-foreground hover:bg-surface hover:text-primary">
              {t("Itinéraires et plans des lignes", "المسارات ومخططات الخطوط")}
            </Link>
            <Link to="/nos-services" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Nos services", "خدماتنا")}
            </Link>
            <Link to="/tarifs-activites-annexes" onClick={() => setMobileOpen(false)} className="rounded-md pl-6 pr-3 py-1.5 text-sm text-muted-foreground hover:bg-surface hover:text-primary">
              {t("Tarifs des activités annexes", "تعريفات الأنشطة الملحقة")}
            </Link>
            <Link to="/appels-doffres" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Appels d'offres", "المناقصات")}
            </Link>
            <Link to="/emploi" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Emploi", "التوظيف")}
            </Link>
            <Link to="/actualite" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Actualité", "الأخبار")}
            </Link>
            <Link to="/galerie" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Galerie", "معرض الصور")}
            </Link>
            <Link to={user ? "/espace-employe" : "/auth"} onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {user ? t("Mon espace", "فضائي") : t("Espace membres", "فضاء الأعضاء")}
            </Link>
            {user && (
              <button type="button" onClick={() => { setMobileOpen(false); void signOut(); }} className="rounded-md px-3 py-2 text-left font-semibold text-primary hover:bg-surface">
                {t("Se déconnecter", "تسجيل الخروج")}
              </button>
            )}
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="rounded-md px-3 py-2 font-semibold text-primary hover:bg-surface">
              {t("Contact", "اتصل بنا")}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}