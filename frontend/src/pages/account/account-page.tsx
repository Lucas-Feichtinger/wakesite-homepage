import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../authentication/auth-context";
import { accountApi } from "./account-api";
import type { AccountResponse } from "./account-dto";
import { ProfileSection } from "./profile-section";
import { PasswordSection } from "./password-section";
import { LanguageSection } from "./language-section";
import { BookingHistory } from "./booking-history";
import { CouponsSection } from "./coupons-section";
import { Button, Skeleton } from "../../components/ui";
import { SectionError } from "./section-status";

export default function AccountPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const { logout } = useAuth();

   const [account, setAccount] = useState<AccountResponse | null>(null);
   const [loading, setLoading] = useState(true);
   const [failed, setFailed] = useState(false);

   useEffect(() => {
      accountApi
         .get()
         .then(setAccount)
         .catch(() => setFailed(true))
         .finally(() => setLoading(false));
   }, []);

   function handleLogout() {
      logout();
      navigate("/");
   }

   if (loading) {
      return (
         <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
            <div role="status" className="w-full max-w-md">
               <span className="sr-only">{t("auth.loading")}</span>
               <Skeleton aria-busy="true" className="h-40 w-full" />
            </div>
         </div>
      );
   }

   if (failed || !account) {
      return (
         <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
            <SectionError />
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-background">
         <div className="on-dark bg-primary px-5 pt-16 text-on-dark">
            <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
               <div className="flex w-full min-w-0 items-center gap-4 sm:w-auto">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center border-(length:--frame) border-on-dark">
                     <User className="h-7 w-7" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                     <h1 className="font-display text-2xl leading-none break-words sm:text-3xl">
                        {account.email}
                     </h1>
                     <p className="mt-1 text-sm text-on-dark-muted">
                        {account.role}
                     </p>
                  </div>
               </div>

               <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="shrink-0"
               >
                  <LogOut className="h-4 w-4" />
                  {t("account.logout")}
               </Button>
            </div>
         </div>

         <div className="mx-auto max-w-5xl space-y-6 px-5 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
               <div className="space-y-6">
                  <ProfileSection account={account} onSaved={setAccount} />
                  <PasswordSection />
                  <LanguageSection />
               </div>

               <div className="space-y-6">
                  <BookingHistory />
                  <CouponsSection />
               </div>
            </div>
         </div>
      </div>
   );
}
