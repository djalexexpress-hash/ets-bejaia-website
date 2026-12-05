import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe – E.T.U.C CHLEF" },
      { name: "description", content: "Définissez un nouveau mot de passe pour votre espace membre E.T.U.C Chlef." },
      { property: "og:title", content: "Nouveau mot de passe – E.T.U.C CHLEF" },
      { property: "og:description", content: "Récupération de l'accès à l'espace membre E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validRecovery, setValidRecovery] = useState(false);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const isRecovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    void supabase.auth.getSession().then(({ data }) => {
      setValidRecovery(isRecovery && Boolean(data.session));
      setReady(true);
    });
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError(t("Les mots de passe ne correspondent pas.", "Passwords do not match."));
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(t("Le mot de passe n’a pas pu être modifié. Utilisez un lien récent.", "The password could not be changed. Please use a recent link."));
      return;
    }
    toast.success(t("Votre mot de passe a été modifié.", "Your password has been changed."));
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div>
      <PageBanner title={t("Nouveau mot de passe", "New password")} subtitle={t("Sécurisez à nouveau votre accès à l’espace membres.", "Secure your access to the members area again.")} />
      <section className="mx-auto flex max-w-7xl justify-center px-4 py-14 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {!ready ? <p className="text-center text-sm text-muted-foreground">{t("Vérification du lien…", "Checking the link…")}</p> : !validRecovery ? (
            <p role="alert" className="text-center text-sm text-destructive">{t("Ce lien est invalide ou expiré. Demandez un nouveau lien depuis la page de connexion.", "This link is invalid or expired. Request a new link from the sign-in page.")}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <KeyRound className="mx-auto h-10 w-10 text-azure" />
              <h1 className="text-center font-display text-2xl font-bold text-primary">{t("Choisir un mot de passe", "Choose a password")}</h1>
              {error && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
              <label className="block text-sm font-semibold">{t("Nouveau mot de passe", "New password")}
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
              </label>
              <label className="block text-sm font-semibold">{t("Confirmer le mot de passe", "Confirm password")}
                <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={8} autoComplete="new-password" className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
              </label>
              <Button type="submit" disabled={loading} className="h-11 w-full">{loading ? t("Modification…", "Updating…") : t("Modifier le mot de passe", "Update password")}</Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
