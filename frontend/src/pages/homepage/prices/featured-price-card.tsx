import { ArrowRight, Check } from "lucide-react";
import { Badge, Button } from "../../../components/ui";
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
      <div
         className={cn(
            "relative border-2 rounded-2xl p-7 flex flex-col gap-5",
            pkg.accent,
            "shadow-xl scale-[1.02] md:scale-105",
         )}
      >
         <div className="flex items-start justify-between gap-2">
            <h3
               className="font-display text-foreground"
               style={{ fontSize: "1.6rem", fontWeight: 800 }}
            >
               {pkg.name}
            </h3>
            {pkg.tag && (
               <Badge className={cn("px-3 py-1", pkg.tagColor)}>
                  {pkg.tag}
               </Badge>
            )}
         </div>

         <div>
            <span className="text-muted-foreground text-sm mr-1">
               {startingAtLabel}
            </span>
            <span className="text-foreground section-heading">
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
                  className="flex items-start gap-2.5 text-sm text-foreground/80"
               >
                  <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  {f}
               </li>
            ))}
         </ul>

         <Button
            onClick={onBook}
            variant={pkg.buttonVariant}
            className="mt-2 py-3 px-6 text-sm"
         >
            {bookNowLabel} <ArrowRight className="w-4 h-4" />
         </Button>
      </div>
   );
}
