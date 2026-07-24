import { Link, useLocation } from "react-router-dom";
import { Card } from "../../../components/ui";

type Props = {
   message: string;
};

export function AuthRequiredCard({ message }: Props) {
   const location = useLocation();

   return (
      <Card className="p-6">
         <h2 className="font-display text-xl font-black text-foreground mb-1">
            Zum Buchen anmelden
         </h2>
         <p className="text-sm text-muted-foreground mb-4">{message}</p>
         <Link
            to="/login"
            state={{ from: location }}
            className="inline-flex items-center gap-2 bg-accent text-white font-bold rounded-xl px-5 py-2.5 text-sm hover:bg-orange-600 transition-colors"
         >
            Anmelden
         </Link>
      </Card>
   );
}
