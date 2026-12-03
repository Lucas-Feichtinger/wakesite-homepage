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
      <div className="bg-primary text-on-dark py-5 sm:py-7 px-5 border-b-2 border-line">
         <Container className="max-w-4xl">
            <Link
               to={backHref}
               className="inline-flex items-center gap-2 min-h-11 sm:min-h-0 text-on-dark-muted text-sm font-semibold mb-1 sm:mb-3 hover:text-on-dark transition-colors focus-ring"
            >
               <ArrowLeft className="w-4 h-4" />{" "}
               {backLabel ?? t("booking.hero.backToCalendar")}
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
               <div>
                  <span className="section-eyebrow text-accent">{step}</span>
                  <h1 className="font-display text-on-dark mt-1 leading-none text-2xl sm:text-3xl font-black">
                     {title}
                  </h1>
                  <p className="text-on-dark-muted text-sm mt-1.5 flex items-center gap-2">
                     {subtitle}
                  </p>
               </div>
               {actions && <div className="shrink-0">{actions}</div>}
            </div>
         </Container>
      </div>
   );
}
