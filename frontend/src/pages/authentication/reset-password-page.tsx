import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Waves } from "lucide-react";
import { Button, FormField } from "../../components/ui";
import { resetPassword } from "./auth-service";

export default function ResetPasswordPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const [searchParams] = useSearchParams();
   const token = searchParams.get("token") ?? "";

   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState("");

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setError("");

      if (password !== confirmPassword) {
         setError(t("auth.resetPassword.mismatch"));
         return;
      }

      setLoading(true);
      try {
         await resetPassword({ token, newPassword: password });
         navigate("/login", { state: { resetSuccess: true } });
      } catch (err) {
         setError(
            err instanceof Error ? err.message : t("auth.resetPassword.failed"),
         );
      } finally {
         setLoading(false);
      }
   }

   if (!token) {
      return (
         <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
            <div className="w-full max-w-sm text-center space-y-4">
               <h1 className="section-heading-md">
                  {t("auth.resetPassword.invalidLink")}
               </h1>
               <Link
                  to="/forgot-password"
                  className="text-xs text-primary font-bold hover:underline"
               >
                  {t("auth.forgotPassword.title")}
               </Link>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
         <div className="w-full max-w-sm">
            <div className="flex flex-col items-center mb-10">
               <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Waves className="w-7 h-7 text-white" strokeWidth={2.5} />
               </div>
               <h1 className="section-heading-md text-center">
                  {t("auth.resetPassword.title")}
               </h1>
               <p className="text-muted-foreground text-sm mt-1 text-center">
                  {t("auth.resetPassword.subtitle")}
               </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
               <FormField
                  label={t("auth.resetPassword.newPassword")}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
               />

               <FormField
                  label={t("auth.resetPassword.confirmPassword")}
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="••••••••"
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
                        {t("auth.resetPassword.submit")}
                        <ArrowRight className="w-4 h-4" />
                     </>
                  )}
               </Button>
            </form>
         </div>
      </div>
   );
}
