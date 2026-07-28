import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "./auth-context";
import { register } from "./auth-service";
import { ArrowRight, Waves } from "lucide-react";
import { Button } from "../../components/ui";

const INPUT_CLASSES =
   "w-full px-4 py-3 border border-border rounded-xl text-sm bg-white focus:outline-none focus:border-primary transition-colors";
const LABEL_CLASSES =
   "font-mono text-xs font-bold text-foreground uppercase tracking-widest block mb-1.5";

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
      <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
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
               <div>
                  <label className={LABEL_CLASSES}>{t("auth.register.email")}</label>
                  <input
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     required
                     placeholder="max@wakeride.at"
                     className={INPUT_CLASSES}
                  />
               </div>

               <div className="grid grid-cols-2 gap-3">
                  <div>
                     <label className={LABEL_CLASSES}>
                        {t("auth.register.firstName")}
                     </label>
                     <input
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Max"
                        className={INPUT_CLASSES}
                     />
                  </div>
                  <div>
                     <label className={LABEL_CLASSES}>
                        {t("auth.register.lastName")}
                     </label>
                     <input
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Mustermann"
                        className={INPUT_CLASSES}
                     />
                  </div>
               </div>

               <div>
                  <label className={LABEL_CLASSES}>{t("auth.register.phone")}</label>
                  <input
                     value={phone}
                     onChange={(e) => setPhone(e.target.value)}
                     placeholder="+43 660 0000000"
                     className={INPUT_CLASSES}
                  />
               </div>

               <div>
                  <label className={LABEL_CLASSES}>
                     {t("auth.register.password")}
                  </label>
                  <input
                     type="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     required
                     placeholder="••••••••"
                     className={INPUT_CLASSES}
                  />
               </div>

               <div>
                  <label className={LABEL_CLASSES}>
                     {t("auth.register.confirmPassword")}
                  </label>
                  <input
                     type="password"
                     value={confirmPassword}
                     onChange={(e) => setConfirmPassword(e.target.value)}
                     required
                     placeholder="••••••••"
                     className={INPUT_CLASSES}
                  />
               </div>

               {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-4 py-3 rounded-xl">
                     {error}
                  </div>
               )}

               <Button
                  type="submit"
                  rounded="xl"
                  disabled={loading}
                  className="w-full py-3.5 text-sm disabled:opacity-60"
               >
                  {loading ? (
                     <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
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
