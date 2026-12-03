import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

type CardVariant = "default" | "dark" | "flat";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
   children: ReactNode;
   className?: string;
   /**
    * default = light surface with hard shadow. dark = teal fill with sand text (focus rings
    * switch to sand automatically). flat = no shadow.
    */
   variant?: CardVariant;
}

/**
 * Race kit card: square, 2 px frame, chamfered top-right corner. The hard shadow sits on the
 * outer shell because the card itself is clipped by the chamfer. `className` and all other
 * props go to the card element.
 */
export function Card({ children, className = "", variant = "default", ...props }: CardProps) {
   return (
      <div className="race-card-shell" data-variant={variant}>
         <div className={cn("race-card", className)} data-variant={variant} {...props}>
            {children}
         </div>
      </div>
   );
}
