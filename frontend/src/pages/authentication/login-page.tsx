import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "./auth-context";
import { ArrowRight, Eye, EyeOff, Waves } from "lucide-react";
import { Button, FormField } from "../../components/ui";

export default function LoginPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const location = useLocation();
   const from = (location.state as { from?: Location } | null)?.from;
   const resetSuccess = (location.state as { resetSuccess?: boolean } | null)
      ?.resetSuccess;

   const { login } = useAuth();

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [showPw, setShowPw] = useState(false);
   const [error, setError] = useState("");
   const [loading, setLoading] = useState(false);

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setLoading(true);

      try {
         await login({ email, password });

         if (from) {
            navigate(from.pathname + from.search, { state: from.state });
         } else {
            navigate("/");
         }
      } catch {
         setError(t("errors.invalidCredentials"));
      } finally {
         setLoading(false);
      }
   }

   return (
      <div className="min-h-[72vh] flex items-center justify-center px-5 py-8 bg-background">
         <div className="w-full max-w-sm">
            {/* Logo */}
            <div className="flex flex-col items-center mb-10">
               <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Waves className="w-7 h-7 text-white" strokeWidth={2.5} />
               </div>
               <h1 className="section-heading-md text-center">
                  {t("auth.login.title")}
               </h1>
               <p className="text-muted-foreground text-sm mt-1 text-center">
                  {t("auth.login.subtitle")}
               </p>
            </div>

            {resetSuccess && (
               <div className="bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-4 py-3 rounded-xl mb-4 text-center">
                  {t("auth.login.resetSuccess")}
               </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
               <FormField
                  label={t("auth.login.email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="max@wakeride.at"
               />

               <FormField
                  label={t("auth.login.password")}
                  labelRight={
                     <Link
                        to="/forgot-password"
                        className="text-xs text-primary font-bold hover:underline"
                     >
                        {t("auth.login.forgotPassword")}
                     </Link>
                  }
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  rightElement={
                     <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                     >
                        {showPw ? (
                           <EyeOff className="w-4 h-4" />
                        ) : (
                           <Eye className="w-4 h-4" />
                        )}
                     </button>
                  }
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
                     <>
                        <span
                           aria-hidden="true"
                           className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin"
                        />
                        <span className="sr-only">{t("auth.loading")}</span>
                     </>
                  ) : (
                     <>
                        {t("auth.login.submit")}
                        <ArrowRight className="w-4 h-4" />
                     </>
                  )}
               </Button>
            </form>

            <div className="mt-6 text-center space-y-3">
               <span className="text-xs text-muted-foreground">
                  {t("auth.login.noAccount")}
               </span>
               <p>
                  <Link
                     to="/register"
                     className="text-xs text-primary font-bold hover:underline"
                  >
                     {t("auth.login.register")}
                  </Link>
               </p>
            </div>

            <div className="mt-8 bg-secondary border border-border rounded-xl p-4 text-xs text-muted-foreground text-center">
               <p className="font-bold text-foreground mb-1">
                  {t("auth.login.demoCredentials")}
               </p>
               <p>
                  Email:{" "}
                  <span className="font-mono text-primary">
                     admin@wakesite.com
                  </span>{" "}
                  · Password:{" "}
                  <span className="font-mono text-primary">admin123</span>
               </p>
            </div>
         </div>
      </div>
   );
}
