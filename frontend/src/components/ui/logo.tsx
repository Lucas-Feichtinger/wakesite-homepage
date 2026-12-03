import { Waves } from "lucide-react";
import { cn } from "../../utils/cn";

interface LogoProps {
   className?: string;
   iconClassName?: string;
   textClassName?: string;
   /**
    * light = teal on a light background, dark = sand plus yellow on a dark one. Yellow is only
    * used on dark; on light the whole logo is teal.
    * If omitted, `text-white` in textClassName (the old way of signalling a dark background) selects dark.
    */
   tone?: "light" | "dark";
}

/** WAKESITE wordmark with wave icon. Set `tone` to match the background it sits on. */
export function Logo({
   className,
   iconClassName,
   textClassName: wakeClassName,
   tone,
}: LogoProps) {
   const isDark = tone ? tone === "dark" : /(^|\s)text-white(\s|$)/.test(wakeClassName ?? "");

   return (
      <div className={cn("flex items-center gap-2", className)}>
         <Waves
            className={cn(isDark ? "text-sun" : "text-primary", iconClassName)}
            strokeWidth={2.5}
         />
         <span
            className={cn(
               "logo-heading font-bold tracking-tight",
               wakeClassName,
               isDark ? "text-on-dark" : "text-primary",
            )}
         >
            WAKE
            <span
               className={cn(
                  "logo-heading font-bold tracking-tight",
                  isDark ? "text-sun" : "text-primary",
               )}
            >
               SITE
            </span>
         </span>
      </div>
   );
}
