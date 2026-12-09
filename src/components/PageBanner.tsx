import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface PageBannerProps {
  title: string;
  subtitle: string;
}

export function PageBanner({ title, subtitle }: PageBannerProps) {
  const { t } = useLanguage();

  return (
    <section className="bg-primary py-12 text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary-foreground/75">
          <Link to="/" className="hover:text-primary-foreground">
            {t("Accueil", "الرئيسية")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{title}</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-primary-foreground/85">{subtitle}</p>
      </div>
    </section>
  );
}