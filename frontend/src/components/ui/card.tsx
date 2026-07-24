import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
   children: ReactNode;
   className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
   return (
      <div className={cn("surface-card", className)} {...props}>
         {children}
      </div>
   );
}
