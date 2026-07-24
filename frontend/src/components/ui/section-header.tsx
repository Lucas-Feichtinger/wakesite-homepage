import type { ElementType, ReactNode } from "react";
import { cn } from "../../utils/cn";

interface SectionHeaderProps {
   eyebrow: ReactNode;
   title: ReactNode;
   titleClassName?: string;
   description?: ReactNode;
   descriptionClassName?: string;
   as?: ElementType;
   align?: "left" | "center";
   className?: string;
}

export function SectionHeader({
   eyebrow,
   title,
   titleClassName = "mt-2",
   description,
   descriptionClassName = "mt-3",
   as: Heading = "h2",
   align = "left",
   className = "",
}: SectionHeaderProps) {
   return (
      <div className={cn(align === "center" && "text-center", className)}>
         <span className="section-eyebrow">{eyebrow}</span>
         <Heading className={cn("section-heading", titleClassName)}>
            {title}
         </Heading>
         {description && (
            <p className={cn("text-muted-foreground", descriptionClassName)}>
               {description}
            </p>
         )}
      </div>
   );
}
