import { cn } from "../../utils/cn";

/** Tailwind classes for a text input: 2 px teal frame, focus ring, invalid (destructive) and disabled states. */
export const INPUT_CLASSES =
   "w-full min-h-11 px-4 py-2.5 border-2 border-line rounded-md text-base text-foreground bg-card placeholder:text-muted-foreground focus:outline-none focus:ring-[3px] focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors aria-[invalid=true]:border-destructive aria-[invalid=true]:focus:ring-destructive disabled:opacity-60 disabled:bg-secondary disabled:cursor-not-allowed";

const LABEL_VARIANT_CLASSES = {
   default: "text-foreground",
   muted: "text-muted-foreground",
} as const;

export type LabelVariant = keyof typeof LABEL_VARIANT_CLASSES;

/** Label colour variant: `default` uses foreground, `muted` the muted foreground. */
export function formLabelClassName(variant: LabelVariant = "default") {
   return cn(
      "font-display text-base font-bold uppercase tracking-[0.08em]",
      LABEL_VARIANT_CLASSES[variant],
   );
}
