import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Waves } from "lucide-react";
import { Button, FormField } from "../../components/ui";
import { requestPasswordReset } from "./auth-service";

export default function ForgotPasswordPage() {
   const { t } = useTranslation();

   const [email, setEmail] = useState("");
   const [loading, setLoading] = useState(false);
   const [submitted, setSubmitted] = useState(false);
   const [error, setError] = useState("");

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setLoading(true);
      setError("");

      try {
         await requestPasswordReset({ email });
         setSubmitted(true);
      } catch (err) {
         setError(
            err instanceof Error ? err.message : t("auth.forgotPassword.failed"),
         );
      } finally {
         setLoading(false);
      }
   }

   return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
         <div className="w-full max-w-sm">
            <div className="flex flex-col items-center mb-10">
               <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Waves className="w-7 h-7 text-white" strokeWidth={2.5} />
               </div>
               <h1 className="section-heading-md text-center">
                  {t("auth.forgotPassword.title")}
               </h1>
               <p className="text-muted-foreground text-sm mt-1 text-center">
                  {t("auth.forgotPassword.subtitle")}
               </p>
            </div>

            {submitted ? (
               <div className="bg-secondary border border-border rounded-xl p-4 text-sm text-foreground text-center">
                  {t("auth.forgotPassword.sent")}
               </div>
            ) : (
               <form onSubmit={handleSubmit} className="space-y-4">
                  <FormField
                     label={t("auth.forgotPassword.email")}
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     required
                     placeholder="max@wakeride.at"
                  />

                  {error && (
                     <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-4 py-3 rounded-xl">
                        {error}
                     </div>
                  )}

                  <Button
                     type="submit"
                     rounded="xl"
                     disabled={loading}
                     aria-busy={loading}
                     full
                     className="py-3.5 text-sm"
                  >
                     {loading ? (
                        <span className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin" />
                     ) : (
                        <>
                           {t("auth.forgotPassword.submit")}
                           <ArrowRight className="w-4 h-4" />
                        </>
                     )}
                  </Button>
               </form>
            )}

            <div className="mt-6 text-center">
               <Link
                  to="/login"
                  className="text-xs text-primary font-bold hover:underline"
               >
                  {t("auth.forgotPassword.backToLogin")}
               </Link>
            </div>
         </div>
      </div>
   );
}
