import { cn } from "../../utils/cn";

export const INPUT_CLASSES =
   "w-full px-4 py-3 border border-border rounded-xl text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors disabled:opacity-60 disabled:bg-secondary";

const LABEL_VARIANT_CLASSES = {
   default: "text-foreground",
   muted: "text-muted-foreground",
} as const;

export type LabelVariant = keyof typeof LABEL_VARIANT_CLASSES;

export function formLabelClassName(variant: LabelVariant = "default") {
   return cn(
      "font-mono text-xs font-bold uppercase tracking-widest",
      LABEL_VARIANT_CLASSES[variant],
   );
}
