import { Phone, Mail, Car } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Container, Logo } from "../components/ui";

const linkClass =
   "text-sm text-on-dark-muted hover:text-accent hover:underline focus-visible:text-accent focus-visible:underline underline-offset-4 transition-colors inline-flex items-center gap-1.5 mt-2 focus-ring";
const headingClass =
   "font-display text-base font-bold uppercase tracking-widest text-on-dark mb-3";

export default function Footer() {
   const { t } = useTranslation();

   return (
      <footer className="on-dark bg-primary text-on-dark-muted py-12">
         <Container>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
               {/* Brand */}
               <div className="col-span-2 md:col-span-1">
                  <Logo
                     className="mb-3"
                     tone="dark"
                     iconClassName="size-6"
                     textClassName="text-2xl"
                  />
                  <p className="text-sm text-on-dark-muted max-w-xs leading-relaxed">
                     {t("footer.tagline")}
                  </p>
               </div>

               {/* Address */}
               <div>
                  <h3 className={headingClass}>
                     {t("footer.address.title")}
                  </h3>
                  <span className="text-sm text-on-dark-muted inline-flex items-center gap-1.5 mt-2">
                     <Car className="w-3.5 h-3.5" />
                     {t("footer.address.line")}
                  </span>
                  <Link
                     to={`tel:${t("footer.address.phoneRaw")}`}
                     className={linkClass}
                  >
                     <Phone className="w-3.5 h-3.5" />
                     {t("footer.address.phone")}
                  </Link>
                  <p>
                     <Link
                        to={`mailto:${t("footer.contact.email")}?subject=${encodeURIComponent(
                           t("footer.contact.emailSubject"),
                        )}`}
                        className={linkClass}
                     >
                        <Mail className="w-3.5 h-3.5" />
                        {t("footer.contact.email")}
                     </Link>
                  </p>
               </div>

               {/* Opening hours */}
               <div>
                  <h3 className={headingClass}>
                     {t("footer.hours.title")}
                  </h3>
                  <p className="text-sm font-semibold text-on-dark mb-1">
                     {t("footer.hours.period")}
                  </p>
                  <p className="text-sm text-on-dark-muted leading-relaxed">
                     {t("footer.hours.weekday")}
                  </p>
                  <p className="text-sm text-on-dark-muted leading-relaxed">
                     {t("footer.hours.weekend")}
                  </p>
               </div>

               {/* Contact */}
               <div>
                  <h3 className={headingClass}>
                     {t("footer.contact.title")}
                  </h3>
                  <ul className="space-y-1 mb-3">
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_93337c922d6e460291ec78349b2bde08.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className={linkClass}
                        >
                           {t("footer.contact.legalNotice")}
                        </Link>
                     </li>
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_5ac826ef81004c4780944863512c539b.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className={linkClass}
                        >
                           {t("footer.contact.disclaimer")}
                        </Link>
                     </li>
                     <li>
                        <Link
                           to="https://www.wakeground.at/_files/ugd/35b36b_93337c922d6e460291ec78349b2bde08.pdf"
                           target="_blank"
                           rel="noreferrer"
                           className={linkClass}
                        >
                           {t("footer.contact.termsConditions")}
                        </Link>
                     </li>
                  </ul>
               </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-dark-border mt-10 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
               <p className="text-sm text-on-dark-muted">{t("footer.copyright")}</p>
            </div>
         </Container>
      </footer>
   );
}
