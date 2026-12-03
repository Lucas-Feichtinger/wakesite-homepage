import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Container, Skeleton } from "../../../../components/ui";
import type { PriceResponse } from "../../../homepage/prices/prices-dto";

type Props = {
   loading: boolean;
   price: PriceResponse | null;
   loadError: string;
   children: (price: PriceResponse) => ReactNode;
};

/** Renders a spinner while loading, an error message if the price wasn't found, or the resolved price. */
export function PriceLoadGuard({ loading, price, loadError, children }: Props) {
   const { t } = useTranslation();

   if (loading) {
      return (
         <div className="min-h-screen pt-32 flex justify-center bg-background">
            <div role="status">
               <span className="sr-only">{t("auth.loading")}</span>
               <Skeleton className="h-8 w-48" />
            </div>
         </div>
      );
   }

   if (!price) {
      return (
         <div className="min-h-screen pt-32 pb-16 bg-background">
            <Container className="max-w-2xl">
               <p className="text-center text-destructive text-sm">{loadError}</p>
            </Container>
         </div>
      );
   }

   return <>{children(price)}</>;
}
