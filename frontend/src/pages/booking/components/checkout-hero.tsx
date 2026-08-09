import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Container } from "../../../components/ui";

type Props = {
   step: string;
   title: ReactNode;
   subtitle: ReactNode;
   backHref?: string;
   backLabel?: string;
   actions?: ReactNode;
};

export function CheckoutHero({
   step,
   title,
   subtitle,
   backHref = "/booking-calendar",
   backLabel,
   actions,
}: Props) {
   const { t } = useTranslation();

   return (
      <div className="bg-linear-to-br from-primary to-[#083a66] text-white py-7 px-5 shadow-[0_8px_24px_-8px_rgba(11,79,138,0.5)]">
         <Container className="max-w-4xl">
            <Link
               to={backHref}
               className="flex items-center gap-2 text-sky-300 text-sm font-semibold mb-3 hover:text-white transition-colors"
            >
               <ArrowLeft className="w-4 h-4" />{" "}
               {backLabel ?? t("booking.hero.backToCalendar")}
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
               <div>
                  <span className="section-eyebrow text-orange-300">
                     {step}
                  </span>
                  <h1 className="font-display text-white mt-1 leading-none text-2xl sm:text-3xl font-black">
                     {title}
                  </h1>
                  <p className="text-sky-200 text-sm mt-1.5 flex items-center gap-2">
                     {subtitle}
                  </p>
               </div>
               {actions && <div className="shrink-0">{actions}</div>}
            </div>
         </Container>
      </div>
   );
}
