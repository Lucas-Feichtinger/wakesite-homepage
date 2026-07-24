import type { ComponentType } from "react";
import { cn } from "../../utils/cn";

type StatIcon = ComponentType<{ className?: string }>;

interface StatCardProps {
   icon: StatIcon;
   label: string;
   variant?: "chip" | "tile";
   stat?: string;
   className?: string;
}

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
               "border rounded-2xl p-6 flex flex-col gap-3",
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
      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-full">
         <Icon className="w-4 h-4 text-orange-400" />
         {label}
      </div>
   );
}
