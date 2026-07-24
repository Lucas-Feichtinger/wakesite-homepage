import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
   children: ReactNode;
   className?: string;
}

export function Badge({ children, className = "", ...props }: BadgeProps) {
   return (
      <span className={cn("badge", className)} {...props}>
         {children}
      </span>
   );
}
