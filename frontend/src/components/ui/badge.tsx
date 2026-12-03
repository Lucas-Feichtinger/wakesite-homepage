import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

type BadgeVariant = "accent" | "neutral" | "status";
export type BadgeStatus = "free" | "few" | "full" | "cancelled";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
   children: ReactNode;
   className?: string;
   /**
    * accent: yellow fill with teal text. neutral (default): secondary surface. status: session
    * availability colours with a dot, independent of the yellow accent.
    */
   variant?: BadgeVariant;
   /** Only used by the `status` variant. Defaults to `free`. */
   status?: BadgeStatus;
}

/**
 * Small framed tag. The `status` variant (free / few / full / cancelled) pairs a coloured dot
 * with text, so state is never conveyed by colour alone; keep a text label as children.
 */
export function Badge({
   children,
   className = "",
   variant = "neutral",
   status = "free",
   ...props
}: BadgeProps) {
   const isStatus = variant === "status";
   return (
      <span
         className={cn("badge", className)}
         data-variant={variant}
         data-status={isStatus ? status : undefined}
         {...props}
      >
         {isStatus && <span className="badge-dot" aria-hidden="true" />}
         {children}
      </span>
   );
}
