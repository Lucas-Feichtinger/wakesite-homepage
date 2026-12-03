import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

/** Props for {@link Sheet}. */
export interface SheetProps {
   open: boolean;
   /** Called on Esc, backdrop click or the close button. */
   onClose: () => void;
   /** Visible title; also the accessible name of the dialog. */
   title: string;
   /** Accessible label for the close button. Must be translated by the caller (this component has no i18n). */
   closeLabel: string;
   children: ReactNode;
   className?: string;
}

const FOCUSABLE =
   "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])";

const MD_QUERY = "(min-width: 768px)";

function subscribe(callback: () => void) {
   const mql = window.matchMedia(MD_QUERY);
   mql.addEventListener("change", callback);
   return () => mql.removeEventListener("change", callback);
}

function useIsDesktop() {
   return useSyncExternalStore(
      subscribe,
      () => window.matchMedia(MD_QUERY).matches,
      () => false,
   );
}

/**
 * Modal sheet: bottom sheet below `md`, right side panel from `md` up.
 * Rendered in a portal; traps focus, closes on Esc / backdrop, locks body scroll
 * and restores focus to the previously focused element on close.
 */
export function Sheet({ open, onClose, title, closeLabel, children, className }: SheetProps) {
   const titleId = useId();
   const panelRef = useRef<HTMLDivElement>(null);
   const reduce = useReducedMotion();
   const desktop = useIsDesktop();

   useEffect(() => {
      if (!open) return;
      const previous = document.activeElement as HTMLElement | null;
      const { overflow, paddingRight } = document.body.style;
      // Compensate the scrollbar that disappears, so the page does not jump sideways.
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (scrollbar > 0) {
         const current = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
         document.body.style.paddingRight = `${current + scrollbar}px`;
      }
      panelRef.current?.focus();
      return () => {
         document.body.style.overflow = overflow;
         document.body.style.paddingRight = paddingRight;
         previous?.focus();
      };
   }, [open]);

   const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
         event.stopPropagation();
         onClose();
         return;
      }
      if (event.key !== "Tab") return;
      const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
         (el) => el.getClientRects().length > 0 && !el.closest("[hidden],[inert]"),
      );
      if (nodes.length === 0) {
         event.preventDefault();
         return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || current === panelRef.current)) {
         event.preventDefault();
         last.focus();
      } else if (!event.shiftKey && current === last) {
         event.preventDefault();
         first.focus();
      }
   };

   const hidden = desktop ? { x: "100%", y: 0 } : { x: 0, y: "100%" };
   const shown = { x: 0, y: 0 };
   const transition = reduce
      ? { duration: 0 }
      : { type: "tween" as const, duration: 0.22, ease: "easeOut" as const };

   return createPortal(
      <AnimatePresence>
         {open ? (
            <div className="fixed inset-0 z-[60]" onKeyDown={onKeyDown}>
               <motion.div
                  className="absolute inset-0 bg-primary/60"
                  data-testid="sheet-backdrop"
                  aria-hidden="true"
                  onClick={onClose}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
               />
               <motion.div
                  ref={panelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  tabIndex={-1}
                  initial={hidden}
                  animate={shown}
                  exit={hidden}
                  transition={transition}
                  className={cn(
                     "absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col border-t-(length:--frame) border-line bg-card text-card-foreground shadow-hard outline-none",
                     "md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-full md:max-w-md md:border-l-(length:--frame) md:border-t-0",
                     className,
                  )}
               >
                  <div className="flex items-center justify-between gap-3 border-b-(length:--frame) border-line px-5 py-2">
                     <h2
                        id={titleId}
                        className="font-display text-2xl font-extrabold text-foreground [font-style:var(--display-style)] [text-transform:var(--ui-transform)]"
                     >
                        {title}
                     </h2>
                     <button
                        type="button"
                        onClick={onClose}
                        aria-label={closeLabel}
                        className="focus-ring -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
                     >
                        <X aria-hidden="true" className="h-6 w-6" />
                     </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5">{children}</div>
               </motion.div>
            </div>
         ) : null}
      </AnimatePresence>,
      document.body,
   );
}
