import type { ComponentType } from "react";
import { cn } from "../../utils/cn";

type StatIcon = ComponentType<{ className?: string }>;

interface StatCardProps {
   icon: StatIcon;
   label: string;
   /** chip (default): compact pill for dark backgrounds, yellow icon on a raised teal fill. tile: light framed card. */
   variant?: "chip" | "tile";
   /** Large figure shown above the label; only used by the `tile` variant. */
   stat?: string;
   /** Only applied to the `tile` variant. */
   className?: string;
}

/** Icon plus label (and optional figure) for facts such as session length or capacity. */
export function StatCard({
   icon: Icon,
   label,
   variant = "chip",
   stat,
   className = "",
}: StatCardProps) {
   if (variant === "tile") {
      return (
         <div
            className={cn(
               "border-2 border-line bg-card rounded-lg shadow-hard-sm p-6 flex flex-col gap-3",
               className,
            )}
         >
            <Icon className="w-6 h-6 text-primary" />
            {stat && <p className="section-heading-md leading-none">{stat}</p>}
            <p className="text-muted-foreground text-sm leading-snug">
               {label}
            </p>
         </div>
      );
   }

   return (
      <div className="flex items-center gap-2 bg-dark-raised border-2 border-dark-border text-on-dark font-display text-lg font-bold uppercase tracking-wide px-4 py-1 rounded-md">
         <Icon className="w-4 h-4 text-sun" />
         {label}
      </div>
   );
}
