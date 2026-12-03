import { ArrowRight, Check } from "lucide-react";
import { Badge, Button, Card } from "../../../components/ui";
import { cn } from "../../../utils/cn";
import type { PriceResponse } from "./prices-dto";
import type { FEATURED_PACKAGES } from "./prices.data";

export type FeaturedPackage = (typeof FEATURED_PACKAGES)[number] & {
   name: string;
   per: string;
   tag: string;
   features: string[];
   priceAdult: string;
   backendPkg?: PriceResponse;
};

type Props = {
   pkg: FeaturedPackage;
   startingAtLabel: string;
   bookNowLabel: string;
   onBook: () => void;
};

export function FeaturedPriceCard({
   pkg,
   startingAtLabel,
   bookNowLabel,
   onBook,
}: Props) {
   return (
      <Card
         variant={pkg.highlighted ? "dark" : "default"}
         className="p-7 flex flex-col gap-5"
      >
         <div className="flex items-start justify-between gap-2">
            <h3 className="section-heading-sm">{pkg.name}</h3>
            {pkg.tag && (
               <Badge variant={pkg.highlighted ? "accent" : "neutral"}>
                  {pkg.tag}
               </Badge>
            )}
         </div>

         <div>
            <span className="text-muted-foreground text-sm mr-1">
               {startingAtLabel}
            </span>
            <span className="text-foreground section-heading tabular-nums">
               {pkg.priceAdult}
            </span>
            {pkg.per && (
               <span className="text-muted-foreground text-sm ml-2">
                  {pkg.per}
               </span>
            )}
         </div>

         <ul className="flex flex-col gap-2.5">
            {pkg.features.map((f) => (
               <li
                  key={f}
                  className="flex items-start gap-2.5 text-sm text-foreground"
               >
                  <Check
                     className={cn(
                        "w-4 h-4 mt-0.5 shrink-0",
                        pkg.highlighted ? "text-accent" : "text-primary",
                     )}
                  />
                  {f}
               </li>
            ))}
         </ul>

         <Button
            onClick={onBook}
            variant={pkg.buttonVariant}
            className="mt-2 text-sm"
         >
            {bookNowLabel} <ArrowRight className="w-4 h-4" />
         </Button>
      </Card>
   );
}
