import { Phone, Mail, Car } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Container, Logo } from "../components/ui";

export default function Footer() {
   const { t } = useTranslation();

   return (
      <footer className="bg-sky-950 text-sky-300 py-12">
         <Container>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
               {/* Brand */}
               <div className="col-span-2 md:col-span-1">
                  <Logo
                     className="mb-3"
                     iconClassName="size-6"
                     textClassName="text-2xl text-white"
                  />
                  <p className="text-xs text-sky-400 max-w-xs leading-relaxed">
                     {t("footer.tagline")}
                  </p>
               </div>

               {/* Address */}
               <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200 mb-3">
                     {t("footer.address.title")}
                  </h3>
                  <span className="text-xs text-sky-400 hover:text-white transition-colors inline-flex items-center gap-1.5 mt-2">
                     <Car className="w-3.5 h-3.5" />
                     {t("footer.address.line")}
                  </span>
                  <Link
                     to={`tel:${t("footer.address.phoneRaw")}`}
                     className="text-xs text-sky-400 hover:text-white transition-colors inline-flex items-center gap-1.5 mt-2"
                  >
                     <Phone className="w-3.5 h-3.5" />
                     {t("footer.address.phone")}
                  </Link>
                  <p>
                     <Link
                        to={`mailto:${t("footer.contact.email")}?subject=${encodeURIComponent(
                           t("footer.contact.emailSubject"),
                        )}`}
                        className="text-xs text-sky-400 hover:text-white transition-colors inline-flex items-center gap-1.5 mt-2"
                     >
                        <Mail className="w-3.5 h-3.5" />
                        {t("footer.contact.email")}
                     </Link>
                  </p>
               </div>

               {/* Opening hours */}
               <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200 mb-3">
                     {t("footer.hours.title")}
                  </h3>
                  <p className="text-xs font-semibold text-sky-300 mb-1">
                     {t("footer.hours.period")}
                  </p>
                  <p className="text-xs text-sky-400 leading-relaxed">
                     {t("footer.hours.weekday")}
                  </p>
                  <p className="text-xs text-sky-400 leading-relaxed">
                     {t("footer.hours.weekend")}
                  </p>
               </div>

               {/* Contact */}
               <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-200 mb-3">
                     {t("footer.contact.title")}
                  </h3>
                  <ul className="space-y-1.5 mb-3">
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_93337c922d6e460291ec78349b2bde08.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className="text-xs text-sky-400 hover:text-white transition-colors"
                        >
                           {t("footer.contact.legalNotice")}
                        </Link>
                     </li>
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_5ac826ef81004c4780944863512c539b.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className="text-xs text-sky-400 hover:text-white transition-colors"
                        >
                           {t("footer.contact.disclaimer")}
                        </Link>
                     </li>
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_93337c922d6e460291ec78349b2bde08.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className="text-xs text-sky-400 hover:text-white transition-colors"
                        >
                           {t("footer.contact.termsConditions")}
                        </Link>
                     </li>
                  </ul>
               </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-sky-800 mt-10 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
               <p className="text-xs text-sky-500">{t("footer.copyright")}</p>
            </div>
         </Container>
      </footer>
   );
}
