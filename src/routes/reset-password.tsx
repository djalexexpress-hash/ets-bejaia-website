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
      setError(t("Les mots de passe ne correspondent pas.", "كلمتا المرور غير متطابقتين."));
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.code === "weak_password"
        ? t("Ce mot de passe est trop courant et facile à deviner. Choisissez-en un plus original (mélangez lettres, chiffres et symboles).", "كلمة المرور هذه شائعة جداً وسهلة التخمين. اختر كلمة مرور أقوى (امزج الحروف والأرقام والرموز).")
        : t("Le mot de passe n’a pas pu être modifié. Utilisez un lien récent.", "تعذّر تغيير كلمة المرور. يرجى استخدام رابط حديث."));
      return;
    }
    toast.success(t("Votre mot de passe a été modifié.", "تم تغيير كلمة المرور."));
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div>
      <PageBanner title={t("Nouveau mot de passe", "كلمة المرور الجديدة")} subtitle={t("Sécurisez à nouveau votre accès à l’espace membres.", "أمّن وصولك إلى فضاء الأعضاء من جديد.")} />
      <section className="mx-auto flex max-w-7xl justify-center px-4 py-14 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {!ready ? <p className="text-center text-sm text-muted-foreground">{t("Vérification du lien…", "جارٍ التحقق من الرابط…")}</p> : !validRecovery ? (
            <p role="alert" className="text-center text-sm text-destructive">{t("Ce lien est invalide ou expiré. Demandez un nouveau lien depuis la page de connexion.", "هذا الرابط غير صالح أو منتهي الصلاحية. اطلب رابطاً جديداً من صفحة تسجيل الدخول.")}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <KeyRound className="mx-auto h-10 w-10 text-azure" />
              <h1 className="text-center font-display text-2xl font-bold text-primary">{t("Choisir un mot de passe", "اختر كلمة مرور")}</h1>
              {error && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
              <label className="block text-sm font-semibold">{t("Nouveau mot de passe", "كلمة المرور الجديدة")}
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
              </label>
              <label className="block text-sm font-semibold">{t("Confirmer le mot de passe", "تأكيد كلمة المرور")}
                <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={8} autoComplete="new-password" className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm" />
              </label>
              <Button type="submit" disabled={loading} className="h-11 w-full">{loading ? t("Modification…", "جارٍ التحديث…") : t("Modifier le mot de passe", "تحديث كلمة المرور")}</Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
