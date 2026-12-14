import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { KeyRound, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageContext";
import { useMemberAuth } from "@/components/MemberAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

type AuthMode = "signin" | "signup" | "forgot";

function safeRedirect(value: string | undefined): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/espace-employe";
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => {
    const redirect = search["redirect"];
    return typeof redirect === "string" ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { title: "Espace membres – E.T.U.C CHLEF" },
      { name: "description", content: "Connexion à l'espace des membres et employés de l'E.T.U.C Chlef." },
      { property: "og:title", content: "Espace membres – E.T.U.C CHLEF" },
      { property: "og:description", content: "Accédez aux demandes internes de l'E.T.U.C Chlef." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const inputClass = "mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" className="h-[18px] w-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
    </svg>
  );
}

function AuthPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, loading: sessionLoading } = useMemberAuth();
  const search = Route.useSearch();
  const destination = safeRedirect(search.redirect);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  useEffect(() => {
    if (!sessionLoading && user) void navigate({ to: destination });
  }, [destination, navigate, sessionLoading, user]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (mode === "signup" && password !== confirmation) {
      setError(t("Les mots de passe ne correspondent pas.", "كلمتا المرور غير متطابقتين."));
      return;
    }
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        toast.success(t("Le lien de récupération a été envoyé par e-mail.", "تم إرسال رابط الاسترجاع عبر البريد الإلكتروني."));
        setMode("signin");
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setConfirmationSent(true);
        } else {
          await navigate({ to: destination });
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        await navigate({ to: destination });
      }
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      if (code === "weak_password") {
        setError(t("Ce mot de passe est trop courant et facile à deviner. Choisissez-en un plus original (mélangez lettres, chiffres et symboles).", "كلمة المرور هذه شائعة جداً وسهلة التخمين. اختر كلمة مرور أقوى (امزج الحروف والأرقام والرموز)."));
      } else if (code === "user_already_exists" || code === "email_exists") {
        setError(t("Un compte existe déjà avec cette adresse. Connectez-vous.", "يوجد حساب بهذا البريد. سجّل الدخول."));
      } else if (code === "invalid_credentials") {
        setError(t("E-mail ou mot de passe incorrect.", "البريد أو كلمة المرور غير صحيحة."));
      } else if (code === "email_not_confirmed") {
        setError(t("Confirmez d’abord votre adresse e-mail via le lien reçu.", "أكّد بريدك الإلكتروني أولاً عبر الرابط المرسل."));
      } else setError(t("L’opération a échoué. Vérifiez vos informations ou réessayez.", "فشلت العملية. تحقق من معلوماتك أو حاول مجدداً."));
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuth(provider: "google" | "lovable") {
    setError("");
    setLoading(true);
    try {
      const callback = `${window.location.origin}/auth${search.redirect ? `?redirect=${encodeURIComponent(destination)}` : ""}`;
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: callback });
      if (result.error) throw result.error;
      if (result.redirected) return;
      await navigate({ to: destination });
    } catch {
      setError(t("La connexion n’a pas abouti. Veuillez réessayer.", "فشل تسجيل الدخول. يرجى المحاولة مجدداً."));
      setLoading(false);
    }
  }

  return (
    <div>
      <PageBanner title={t("Espace membres", "فضاء الأعضاء")} subtitle={t("Accédez aux demandes internes réservées aux membres validés de l’entreprise.", "الوصول إلى الطلبات الداخلية المخصصة لأعضاء المؤسسة المعتمدين.")} />
      <section className="mx-auto flex max-w-7xl justify-center px-4 py-14 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {sessionLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">{t("Chargement…", "جارٍ التحميل…")}</p>
          ) : confirmationSent ? (
            <div className="text-center">
              <Mail className="mx-auto h-12 w-12 text-emerald-brand" />
              <h1 className="mt-4 font-display text-2xl font-bold text-primary">{t("Confirmez votre e-mail", "أكّد بريدك الإلكتروني")}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("Cliquez sur le lien reçu, puis connectez-vous. Votre compte devra ensuite être validé par les ressources humaines.", "اضغط على الرابط المستلم ثم سجّل الدخول. يجب بعدها أن تقبل الموارد البشرية حسابك.")}</p>
              <Button className="mt-6" onClick={() => { setConfirmationSent(false); setMode("signin"); }}>{t("Retour à la connexion", "العودة إلى تسجيل الدخول")}</Button>
            </div>
          ) : (
            <>
              <div className="text-center">
                <UserRound className="mx-auto h-10 w-10 text-azure" />
                <h1 className="mt-3 font-display text-2xl font-bold text-primary">
                  {mode === "signin" ? t("Connexion", "تسجيل الدخول") : mode === "signup" ? t("Créer un compte", "إنشاء حساب") : t("Mot de passe oublié", "نسيت كلمة المرور")}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">{t("Utilisez votre adresse e-mail professionnelle ou personnelle.", "استخدم بريدك الإلكتروني المهني أو الشخصي.")}</p>
              </div>

              {mode !== "forgot" && (
                <div className="mt-6 grid gap-3">
                  <Button type="button" variant="outline" disabled={loading} onClick={() => void handleOAuth("google")} className="h-11 w-full border font-medium" style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}>
                    <GoogleLogo />{t("Continuer avec Google", "المتابعة باستخدام Google")}
                  </Button>
                  <Button type="button" variant="outline" disabled={loading} onClick={() => void handleOAuth("lovable")} className="h-11 w-full">
                    <LovableMark className="h-[18px] w-[18px]" />{t("Continuer avec Lovable", "المتابعة باستخدام Lovable")}
                  </Button>
                  <div className="flex items-center gap-3 py-1 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{t("ou avec l’e-mail", "أو بالبريد الإلكتروني")}<span className="h-px flex-1 bg-border" /></div>
                </div>
              )}

              {error && <p role="alert" className="mt-5 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <label className="block text-sm font-semibold text-foreground">{t("Adresse e-mail", "البريد الإلكتروني")}
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={255} className={inputClass} />
                </label>
                {mode !== "forgot" && (
                  <label className="block text-sm font-semibold text-foreground">{t("Mot de passe", "كلمة المرور")}
                    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} className={inputClass} />
                  </label>
                )}
                {mode === "signup" && (
                  <label className="block text-sm font-semibold text-foreground">{t("Confirmer le mot de passe", "تأكيد كلمة المرور")}
                    <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" required minLength={8} className={inputClass} />
                  </label>
                )}
                <Button type="submit" disabled={loading} className="h-11 w-full">
                  <KeyRound className="h-4 w-4" />{loading ? t("Veuillez patienter…", "يرجى الانتظار…") : mode === "signin" ? t("Se connecter", "تسجيل الدخول") : mode === "signup" ? t("Créer mon compte", "إنشاء حسابي") : t("Envoyer le lien", "إرسال الرابط")}
                </Button>
              </form>

              <div className="mt-5 space-y-2 text-center text-sm">
                {mode === "signin" && <button type="button" onClick={() => { setMode("forgot"); setError(""); }} className="block w-full text-primary hover:underline">{t("Mot de passe oublié ?", "هل نسيت كلمة المرور؟")}</button>}
                <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); }} className="block w-full font-semibold text-azure hover:underline">
                  {mode === "signup" ? t("J’ai déjà un compte", "لدي حساب بالفعل") : t("Créer un compte membre", "إنشاء حساب عضو")}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
