import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";

type Props = {
   message: string;
};

export function AuthRequiredCard({ message }: Props) {
   const location = useLocation();
   const { t } = useTranslation();

   return (
      <Card className="p-6">
         <h2 className="font-display text-xl font-black text-foreground mb-1">
            {t("booking.authRequired.title")}
         </h2>
         <p className="text-sm text-muted-foreground mb-4">{message}</p>
         <Link
            to="/login"
            state={{ from: location }}
            className="inline-flex items-center gap-2 bg-accent text-accent-foreground border-2 border-line font-bold rounded-xl px-5 py-2.5 text-sm hover:bg-accent/85 transition-colors"
         >
            {t("booking.authRequired.login")}
         </Link>
      </Card>
   );
}
