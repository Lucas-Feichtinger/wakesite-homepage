import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "./auth-context";
import { register } from "./auth-service";
import { ArrowRight, Waves } from "lucide-react";
import { Button, FormField } from "../../components/ui";

export default function RegisterPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const { login } = useAuth();

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [firstName, setFirstName] = useState("");
   const [lastName, setLastName] = useState("");
   const [phone, setPhone] = useState("");
   const [error, setError] = useState("");
   const [loading, setLoading] = useState(false);

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setError("");

      if (password !== confirmPassword) {
         setError(t("auth.register.passwordMismatch"));
         return;
      }

      setLoading(true);

      try {
         await register({
            email,
            password,
            firstName: firstName || undefined,
            lastName: lastName || undefined,
            phone: phone || undefined,
         });

         await login({ email, password });
         navigate("/");
      } catch (err) {
         setError(
            err instanceof Error ? err.message : t("errors.registrationFailed"),
         );
      } finally {
         setLoading(false);
      }
   }

   return (
      <div className="min-h-[72vh] flex items-center justify-center px-5 py-8 bg-background">
         <div className="w-full max-w-sm">
            <div className="flex flex-col items-center mb-10">
               <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Waves className="w-7 h-7 text-white" strokeWidth={2.5} />
               </div>
               <h1 className="section-heading-md text-center">
                  {t("auth.register.title")}
               </h1>
               <p className="text-muted-foreground text-sm mt-1 text-center">
                  {t("auth.register.subtitle")}
               </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
               <FormField
                  label={t("auth.register.email")}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="max@wakeride.at"
               />

               <div className="grid grid-cols-2 gap-3">
                  <FormField
                     label={t("auth.register.firstName")}
                     value={firstName}
                     onChange={(e) => setFirstName(e.target.value)}
                     placeholder="Max"
                  />
                  <FormField
                     label={t("auth.register.lastName")}
                     value={lastName}
                     onChange={(e) => setLastName(e.target.value)}
                     placeholder="Mustermann"
                  />
               </div>

               <FormField
                  label={t("auth.register.phone")}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+43 660 0000000"
               />

               <FormField
                  label={t("auth.register.password")}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
               />

               <FormField
                  label={t("auth.register.confirmPassword")}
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
                     <>
                        <span
                           aria-hidden="true"
                           className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin"
                        />
                        <span className="sr-only">{t("auth.loading")}</span>
                     </>
                  ) : (
                     <>
                        {t("auth.register.submit")}
                        <ArrowRight className="w-4 h-4" />
                     </>
                  )}
               </Button>
            </form>

            <div className="mt-6 text-center">
               <span className="text-xs text-muted-foreground">
                  {t("auth.register.hasAccount")}
               </span>{" "}
               <Link
                  to="/login"
                  className="text-xs text-primary font-bold hover:underline"
               >
                  {t("auth.register.login")}
               </Link>
            </div>
         </div>
      </div>
   );
}
