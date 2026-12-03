import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

/** Props for {@link Chip}. */
export interface ChipProps
   extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> {
   /** Whether the chip is currently on. Exposed as `aria-pressed`. */
   selected?: boolean;
   /** Called with the next state when the user toggles the chip. */
   onSelectedChange?: (selected: boolean) => void;
   children: ReactNode;
}

/**
 * Toggle / filter chip in the Race kit style: square tag, 2 px teal frame.
 * Selected = yellow fill with teal text (never yellow text on light backgrounds).
 * Minimum touch target 44 px.
 */
export function Chip({
   selected = false,
   onSelectedChange,
   onClick,
   className,
   children,
   type = "button",
   ...props
}: ChipProps) {
   return (
      <button
         type={type}
         aria-pressed={selected}
         onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) onSelectedChange?.(!selected);
         }}
         className={cn(
            "inline-flex min-h-11 max-w-full items-center justify-center gap-2 border-(length:--frame) border-line px-4 py-1.5 text-center break-words",
            "font-display text-base font-bold leading-tight tracking-wide [text-transform:var(--ui-transform)]",
            "cursor-pointer select-none rounded-sm",
            "focus-ring",
            "motion-safe:transition-colors motion-safe:duration-100",
            "disabled:cursor-not-allowed disabled:opacity-50",
            selected
               ? "bg-accent text-accent-foreground"
               : "bg-card text-foreground hover:bg-muted",
            className,
         )}
         {...props}
      >
         {children}
      </button>
   );
}
