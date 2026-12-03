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
import { SectionError, SectionSpinner } from "./section-status";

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
            <SectionSpinner />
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
      <div className="min-h-screen pt-16 px-5 bg-background">
         <div className="max-w-5xl mx-auto py-12 space-y-6">
            <div className="flex items-center justify-between gap-4 mb-2">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shrink-0">
                     <User className="w-7 h-7 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                     <h1 className="section-heading-md">{account.email}</h1>
                     <p className="text-muted-foreground text-sm">
                        {account.role}
                     </p>
                  </div>
               </div>

               <button
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 font-bold transition-all rounded-xl text-sm px-4 py-2.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 shrink-0"
               >
                  <LogOut className="w-4 h-4" />
                  {t("account.logout")}
               </button>
            </div>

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
