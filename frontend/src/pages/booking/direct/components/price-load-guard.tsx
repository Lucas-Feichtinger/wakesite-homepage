import type { ReactNode } from "react";
import { Container } from "../../../../components/ui";
import type { PriceResponse } from "../../../homepage/prices/prices-dto";

type Props = {
   loading: boolean;
   price: PriceResponse | null;
   loadError: string;
   children: (price: PriceResponse) => ReactNode;
};

/** Renders a spinner while loading, an error message if the price wasn't found, or the resolved price. */
export function PriceLoadGuard({ loading, price, loadError, children }: Props) {
   if (loading) {
      return (
         <div className="min-h-screen pt-32 flex justify-center bg-background">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
         </div>
      );
   }

   if (!price) {
      return (
         <div className="min-h-screen pt-32 pb-16 bg-background">
            <Container className="max-w-2xl">
               <p className="text-center text-red-600 text-sm">{loadError}</p>
            </Container>
         </div>
      );
   }

   return <>{children(price)}</>;
}
