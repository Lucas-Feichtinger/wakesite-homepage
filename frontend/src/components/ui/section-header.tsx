import type { ElementType, ReactNode } from "react";
import { cn } from "../../utils/cn";

interface SectionHeaderProps {
   /** Small uppercase label above the title, with a yellow marker (the text itself is never yellow). */
   eyebrow: ReactNode;
   title: ReactNode;
   /** Optional word or phrase shown after the title on a skewed yellow block with teal text. */
   highlight?: ReactNode;
   titleClassName?: string;
   description?: ReactNode;
   descriptionClassName?: string;
   /** Heading element for the title. Defaults to `h2`; pick the level that fits the page outline. */
   as?: ElementType;
   align?: "left" | "center";
   className?: string;
}

/** Section intro: eyebrow, display heading (optionally with a highlighted word) and description. */
export function SectionHeader({
   eyebrow,
   title,
   highlight,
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
            {highlight != null && highlight !== false && (
               <>
                  {" "}
                  <span className="race-highlight">
                     <span className="race-highlight-text">{highlight}</span>
                  </span>
               </>
            )}
         </Heading>
         {description && (
            <p className={cn("text-muted-foreground", descriptionClassName)}>
               {description}
            </p>
         )}
      </div>
   );
}
