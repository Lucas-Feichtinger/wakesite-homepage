import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import i18next from "i18next";
import { useTranslation } from "react-i18next";
import { CalendarDays, LogOut, MapPin, Tag, User, Users } from "lucide-react";
import { useAuth } from "../authentication/auth-context";
import { accountApi } from "./account-api";
import type { AccountResponse } from "./account-dto";
import {
   Button,
   Badge,
   Card,
   FormField,
   INPUT_CLASSES,
} from "../../components/ui";
import { languageOptions } from "../../layout/language-options";
import { bookingSessionApi } from "../booking/booking-api";
import type { BookingHistoryEntry } from "../booking/booking-dto";
import { sessionTypeToFilter } from "../booking/calendar/use-calendar-data";
import { resolveBookingPath } from "../booking/booking-routing";
import { couponApi } from "../booking/direct/coupon-api";
import type { CouponResponse } from "../booking/direct/coupon-dto";
import { couponLabel } from "../booking/direct/coupon-label";
import { pricesApi } from "../homepage/prices/prices-api";
import type { PriceResponse } from "../homepage/prices/prices-dto";

export default function AccountPage() {
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const navigate = useNavigate();
   const { logout } = useAuth();

   const [account, setAccount] = useState<AccountResponse | null>(null);
   const [loading, setLoading] = useState(true);

   const [bookings, setBookings] = useState<BookingHistoryEntry[]>([]);
   const [bookingsLoading, setBookingsLoading] = useState(true);

   const [coupons, setCoupons] = useState<CouponResponse[]>([]);
   const [couponsLoading, setCouponsLoading] = useState(true);

   const [vipPrice, setVipPrice] = useState<PriceResponse | null>(null);

   const [email, setEmail] = useState("");
   const [firstName, setFirstName] = useState("");
   const [lastName, setLastName] = useState("");
   const [phone, setPhone] = useState("");
   const [profileSaving, setProfileSaving] = useState(false);
   const [profileMessage, setProfileMessage] = useState("");

   const [currentPassword, setCurrentPassword] = useState("");
   const [newPassword, setNewPassword] = useState("");
   const [confirmNewPassword, setConfirmNewPassword] = useState("");
   const [passwordSaving, setPasswordSaving] = useState(false);
   const [passwordMessage, setPasswordMessage] = useState("");

   const [language, setLanguage] = useState(i18next.language);
   const [languageSaving, setLanguageSaving] = useState(false);

   useEffect(() => {
      accountApi
         .get()
         .then((data) => {
            setAccount(data);
            setEmail(data.email);
            setFirstName(data.firstName ?? "");
            setLastName(data.lastName ?? "");
            setPhone(data.phone ?? "");
            if (data.preferredLanguage) {
               setLanguage(data.preferredLanguage);
            }
         })
         .finally(() => setLoading(false));

      bookingSessionApi
         .getMyBookings()
         .then(setBookings)
         .finally(() => setBookingsLoading(false));

      couponApi
         .getMine()
         .then(setCoupons)
         .finally(() => setCouponsLoading(false));

      pricesApi
         .get()
         .then((list) =>
            setVipPrice(
               list.find((price) => price.name === "VIP-Ticket") ?? null,
            ),
         )
         .catch(() => setVipPrice(null));
   }, []);

   async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setProfileSaving(true);
      setProfileMessage("");

      try {
         const updated = await accountApi.updateProfile({
            email,
            firstName: firstName || undefined,
            lastName: lastName || undefined,
            phone: phone || undefined,
         });
         setAccount(updated);
         setProfileMessage(t("account.profile.saved"));
      } catch (err) {
         setProfileMessage(
            err instanceof Error
               ? err.message
               : t("account.profile.saveFailed"),
         );
      } finally {
         setProfileSaving(false);
      }
   }

   async function handlePasswordSubmit(
      event: React.FormEvent<HTMLFormElement>,
   ) {
      event.preventDefault();

      if (newPassword !== confirmNewPassword) {
         setPasswordMessage(t("account.password.mismatch"));
         return;
      }

      setPasswordSaving(true);
      setPasswordMessage("");

      try {
         await accountApi.updatePassword({ currentPassword, newPassword });
         setCurrentPassword("");
         setNewPassword("");
         setConfirmNewPassword("");
         setPasswordMessage(t("account.password.changed"));
      } catch (err) {
         setPasswordMessage(
            err instanceof Error
               ? err.message
               : t("account.password.changeFailed"),
         );
      } finally {
         setPasswordSaving(false);
      }
   }

   async function handleLanguageChange(
      e: React.ChangeEvent<HTMLSelectElement>,
   ) {
      const selected = e.target.value;
      setLanguage(selected);
      i18next.changeLanguage(selected);

      setLanguageSaving(true);
      try {
         await accountApi.updateLanguage(selected);
      } catch {
         // Non-critical: the UI already reflects the new language.
      } finally {
         setLanguageSaving(false);
      }
   }

   function handleLogout() {
      logout();
      navigate("/");
   }

   if (loading) {
      return (
         <div className="min-h-screen pt-16 flex items-center justify-center px-5 bg-background">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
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
                     <h1 className="section-heading-md">{account?.email}</h1>
                     <p className="text-muted-foreground text-sm">
                        {account?.role}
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
                  {/* Profile */}
                  <Card className="bg-white p-6">
                     <h2 className="section-heading-sm mb-4">
                        {t("account.profile.title")}
                     </h2>
                     <form onSubmit={handleProfileSubmit} className="space-y-4">
                        <FormField
                           label={t("account.profile.email")}
                           type="email"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           required
                        />

                        <div className="grid grid-cols-2 gap-3">
                           <FormField
                              label={t("account.profile.firstName")}
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                           />
                           <FormField
                              label={t("account.profile.lastName")}
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                           />
                        </div>

                        <FormField
                           label={t("account.profile.phone")}
                           value={phone}
                           onChange={(e) => setPhone(e.target.value)}
                        />

                        {profileMessage && (
                           <p className="text-sm text-muted-foreground">
                              {profileMessage}
                           </p>
                        )}

                        <Button
                           type="submit"
                           rounded="xl"
                           disabled={profileSaving}
                           className="text-sm px-6 py-3"
                        >
                           {t("account.profile.save")}
                        </Button>
                     </form>
                  </Card>

                  {/* Password */}
                  <Card className="bg-white p-6">
                     <h2 className="section-heading-sm mb-4">
                        {t("account.password.title")}
                     </h2>
                     <form
                        onSubmit={handlePasswordSubmit}
                        className="space-y-4"
                     >
                        <FormField
                           label={t("account.password.current")}
                           type="password"
                           value={currentPassword}
                           onChange={(e) => setCurrentPassword(e.target.value)}
                           required
                        />
                        <FormField
                           label={t("account.password.new")}
                           type="password"
                           value={newPassword}
                           onChange={(e) => setNewPassword(e.target.value)}
                           required
                        />
                        <FormField
                           label={t("account.password.confirmNew")}
                           type="password"
                           value={confirmNewPassword}
                           onChange={(e) =>
                              setConfirmNewPassword(e.target.value)
                           }
                           required
                        />

                        {passwordMessage && (
                           <p className="text-sm text-muted-foreground">
                              {passwordMessage}
                           </p>
                        )}

                        <Button
                           type="submit"
                           rounded="xl"
                           disabled={passwordSaving}
                           className="text-sm px-6 py-3"
                        >
                           {t("account.password.submit")}
                        </Button>
                     </form>
                  </Card>

                  {/* Language */}
                  <Card className="bg-white p-6">
                     <h2 className="section-heading-sm mb-4">
                        {t("account.language.title")}
                     </h2>
                     <select
                        value={language}
                        onChange={handleLanguageChange}
                        disabled={languageSaving}
                        className={INPUT_CLASSES}
                     >
                        {languageOptions.map(({ language: label, code }) => (
                           <option key={code} value={code}>
                              {label}
                           </option>
                        ))}
                     </select>
                  </Card>
               </div>

               <div className="space-y-6">
                  {/* Bookings */}
                  <Card className="bg-white p-6">
                     <h2 className="section-heading-sm mb-4">
                        {t("account.bookings.title")}
                     </h2>

                     {bookingsLoading ? (
                        <div className="flex items-center justify-center py-8">
                           <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        </div>
                     ) : bookings.length === 0 ? (
                        <div className="flex flex-col items-center text-center gap-3 py-8">
                           <CalendarDays className="w-8 h-8 text-muted-foreground" />
                           <p className="text-muted-foreground text-sm max-w-xs">
                              {t("account.bookings.empty")}
                           </p>
                           <Button
                              href="/booking-calendar"
                              variant="primary"
                              rounded="xl"
                              className="text-sm px-6 py-3 mt-2"
                           >
                              {t("account.bookings.bookSession")}
                           </Button>
                        </div>
                     ) : (
                        <div className="space-y-3">
                           {bookings.map((booking) => {
                              const isPast = booking.startTime
                                 ? new Date(booking.startTime) < new Date()
                                 : null;
                              const typeLabel =
                                 booking.sessionType === "PRIORITY"
                                    ? t("account.bookings.priorityLabel")
                                    : sessionTypeToFilter[booking.sessionType]
                                      ? t(
                                           sessionTypeToFilter[
                                              booking.sessionType
                                           ],
                                        )
                                      : booking.sessionType;
                              return (
                                 <div
                                    key={booking.bookingId}
                                    className="border border-border rounded-xl p-4"
                                 >
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                       <div>
                                          <p className="font-bold text-sm text-foreground">
                                             {booking.title}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                             {typeLabel}
                                          </p>
                                       </div>
                                       <div className="flex flex-col items-end gap-1 shrink-0">
                                          <Badge
                                             className={`px-2.5 py-1 ${
                                                isPast === false
                                                   ? "bg-primary/10 text-primary"
                                                   : "bg-secondary text-muted-foreground"
                                             }`}
                                          >
                                             {isPast === null
                                                ? t(
                                                     "account.bookings.noFixedDate",
                                                  )
                                                : isPast
                                                  ? t("account.bookings.past")
                                                  : t(
                                                       "account.bookings.upcoming",
                                                    )}
                                          </Badge>
                                          {booking.status !== "CONFIRMED" && (
                                             <Badge className="px-2.5 py-1 bg-red-100 text-red-700">
                                                {booking.status === "CANCELLED"
                                                   ? t(
                                                        "account.bookings.statusCancelled",
                                                     )
                                                   : booking.status}
                                             </Badge>
                                          )}
                                       </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                       {booking.startTime &&
                                          booking.endTime && (
                                             <span className="flex items-center gap-1">
                                                <CalendarDays className="w-3.5 h-3.5" />
                                                {new Date(
                                                   booking.startTime,
                                                ).toLocaleDateString(
                                                   dateLocale,
                                                   {
                                                      day: "2-digit",
                                                      month: "long",
                                                      year: "numeric",
                                                   },
                                                )}
                                                {" · "}
                                                {new Date(
                                                   booking.startTime,
                                                ).toLocaleTimeString(
                                                   dateLocale,
                                                   {
                                                      hour: "2-digit",
                                                      minute: "2-digit",
                                                   },
                                                )}
                                                {" – "}
                                                {new Date(
                                                   booking.endTime,
                                                ).toLocaleTimeString(
                                                   dateLocale,
                                                   {
                                                      hour: "2-digit",
                                                      minute: "2-digit",
                                                   },
                                                )}
                                             </span>
                                          )}
                                       {booking.location && (
                                          <span className="flex items-center gap-1">
                                             <MapPin className="w-3.5 h-3.5" />
                                             {booking.location}
                                          </span>
                                       )}
                                       <span className="flex items-center gap-1">
                                          <Users className="w-3.5 h-3.5" />
                                          {booking.partySize}
                                       </span>
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     )}
                  </Card>

                  {/* Coupons */}
                  <Card className="bg-white p-6">
                     <h2 className="section-heading-sm mb-4">
                        {t("account.coupons.title")}
                     </h2>

                     {couponsLoading ? (
                        <div className="flex items-center justify-center py-8">
                           <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        </div>
                     ) : coupons.length === 0 ? (
                        <div className="flex flex-col items-center text-center gap-3 py-8">
                           <Tag className="w-8 h-8 text-muted-foreground" />
                           <p className="text-muted-foreground text-sm max-w-xs">
                              {t("account.coupons.empty")}
                           </p>
                           {vipPrice && (
                              <Button
                                 href={resolveBookingPath(vipPrice)}
                                 variant="primary"
                                 rounded="xl"
                                 className="text-sm px-6 py-3 mt-2"
                              >
                                 {t("account.coupons.bookVip")}
                              </Button>
                           )}
                        </div>
                     ) : (
                        <div className="space-y-3">
                           {coupons.map((coupon) => (
                              <div
                                 key={coupon.code}
                                 className={`flex items-center justify-between gap-3 border border-border rounded-xl p-4 ${
                                    coupon.status === "EXHAUSTED"
                                       ? "opacity-50"
                                       : ""
                                 }`}
                              >
                                 <div>
                                    <p className="font-mono text-sm font-bold text-foreground">
                                       {coupon.code}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                       {couponLabel(coupon)}
                                    </p>
                                 </div>
                                 {coupon.status === "EXHAUSTED" ? (
                                    <Badge className="px-2.5 py-1 bg-secondary text-muted-foreground shrink-0">
                                       {t("account.coupons.exhausted")}
                                    </Badge>
                                 ) : (
                                    coupon.type === "VIP_PERCENTAGE" &&
                                    vipPrice && (
                                       <Button
                                          href={resolveBookingPath(vipPrice)}
                                          variant="primary"
                                          rounded="xl"
                                          className="text-xs px-4 py-2 shrink-0"
                                       >
                                          {t("account.coupons.bookVip")}
                                       </Button>
                                    )
                                 )}
                              </div>
                           ))}
                        </div>
                     )}
                  </Card>
               </div>
            </div>
         </div>
      </div>
   );
}
