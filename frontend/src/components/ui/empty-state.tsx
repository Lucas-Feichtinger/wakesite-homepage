import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "../../utils/cn";

/** Props for {@link EmptyState}. */
export interface EmptyStateProps {
   /** Icon element. Defaults to a lucide `Inbox` icon. */
   icon?: ReactNode;
   /** Short headline. */
   title: string;
   /** Optional explanatory text. */
   text?: string;
   /** Optional call to action, e.g. a `Button`. */
   action?: ReactNode;
   className?: string;
}

/**
 * Centered empty / no-results placeholder with icon, title, text and optional action.
 * The icon is decorative (`aria-hidden`); `title` and `text` must be translated by the caller.
 */
export function EmptyState({ icon, title, text, action, className }: EmptyStateProps) {
   return (
      <div
         className={cn(
            "flex flex-col items-center gap-3 border-(length:--frame) border-line bg-card px-6 py-10 text-center",
            className,
         )}
      >
         <div
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center border-(length:--frame) border-line bg-accent text-accent-foreground"
         >
            {icon ?? <Inbox className="h-7 w-7" />}
         </div>
         <h3 className="font-display text-2xl font-extrabold [font-style:var(--display-style)] text-foreground [text-transform:var(--ui-transform)]">
            {title}
         </h3>
         {text ? <p className="max-w-md text-sm text-muted-foreground">{text}</p> : null}
         {action ? <div className="mt-2">{action}</div> : null}
      </div>
   );
}
