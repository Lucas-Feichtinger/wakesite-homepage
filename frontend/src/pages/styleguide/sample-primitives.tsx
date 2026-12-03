import type { ButtonHTMLAttributes, ReactNode } from "react";
import { statusColours, type SessionStatus } from "./palettes";
import { focusRing, onDarkScope } from "./sample-styles";

// Small local building blocks for the palette samples. They read the --sg-* custom
// properties set on the palette wrapper and carry no radii, borders, shadows or fonts:
// all of that comes from the Race kit rules in styleguide.css (via the sg-* classes).

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "md" | "sm";

interface SgButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
   variant?: ButtonVariant;
   size?: ButtonSize;
   onDark?: boolean;
}

export function SgButton({
   variant = "primary",
   size = "md",
   onDark = false,
   className = "",
   children,
   ...rest
}: SgButtonProps) {
   return (
      <button
         type="button"
         data-variant={variant}
         data-size={size}
         data-tone={onDark ? "dark" : "light"}
         className={`sg-btn ${focusRing} ${className}`}
         {...rest}
      >
         <span className="sg-btn-label">{children}</span>
      </button>
   );
}

interface SgCardProps {
   tone?: "light" | "dark";
   /** Hero panel: larger cut corner. */
   hero?: boolean;
   className?: string;
   children: ReactNode;
}

/**
 * Card frame. The outer shell exists because the Race kit style cuts a corner with clip-path,
 * which would also cut a box-shadow; its hard shadow is drawn on the shell with drop-shadow.
 */
export function SgCard({ tone = "light", hero = false, className = "", children }: SgCardProps) {
   return (
      <div className="sg-card-shell">
         <div
            className={`sg-card ${tone === "dark" ? onDarkScope : ""} ${className}`}
            data-tone={tone}
            data-hero={hero ? "true" : undefined}
         >
            {children}
         </div>
      </div>
   );
}

/** The emphasised word: skewed flash-colour block with a dark frame. */
export function Highlight({ children }: { children: ReactNode }) {
   return (
      <span className="sg-hl">
         <span className="sg-hl-text">{children}</span>
      </span>
   );
}

interface SampleBlockProps {
   index: number;
   title: string;
   className?: string;
   children: ReactNode;
}

/** One labelled sample on the palette column. Each block is its own container for @-queries. */
export function SampleBlock({ index, title, className = "", children }: SampleBlockProps) {
   return (
      <section className={`@container min-w-0 ${className}`} aria-label={title}>
         <p className="sg-label mb-3 flex items-baseline gap-3 text-(--sg-muted)">
            <span className="tabular-nums">{String(index).padStart(2, "0")}</span>
            <span>{title}</span>
         </p>
         {children}
      </section>
   );
}

export function StatusBadge({ status }: { status: SessionStatus }) {
   const colour = statusColours[status];
   return (
      <span
         className="sg-badge"
         style={{ backgroundColor: colour.bg, color: colour.fg, borderColor: colour.fg }}
      >
         <span className="sg-dot size-1.5" style={{ backgroundColor: colour.dot }} aria-hidden="true" />
         {colour.label}
      </span>
   );
}
