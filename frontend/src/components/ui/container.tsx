import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

interface ContainerProps {
   children: ReactNode;
   className?: string;
}

/** Centered page-width wrapper (max 7xl) with horizontal padding. */
export function Container({ children, className = "" }: ContainerProps) {
   return (
      <div className={cn("max-w-7xl mx-auto px-5", className)}>
         {children}
      </div>
   );
}
