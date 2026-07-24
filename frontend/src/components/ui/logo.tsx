import { Waves } from "lucide-react";
import { cn } from "../../utils/cn";

interface LogoProps {
   className?: string;
   iconClassName?: string;
   textClassName?: string;
}

export function Logo({
   className,
   iconClassName,
   textClassName: wakeClassName,
}: LogoProps) {
   return (
      <div className={cn("flex items-center gap-2", className)}>
         <Waves
            className={cn("text-accent", iconClassName)}
            strokeWidth={2.5}
         />
         <span
            className={cn(
               "logo-heading font-black tracking-tight",
               wakeClassName,
            )}
         >
            WAKE
            <span
               className={"logo-heading font-black tracking-tight text-accent"}
            >
               SITE
            </span>
         </span>
      </div>
   );
}
