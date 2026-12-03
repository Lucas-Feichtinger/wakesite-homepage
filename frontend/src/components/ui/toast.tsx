import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

/** Visual and semantic variant of a toast. `error` is announced assertively. */
export type ToastVariant = "success" | "error" | "info";

/** Options for showing a toast. */
export interface ToastOptions {
   message: ReactNode;
   variant?: ToastVariant;
   /** Auto-dismiss delay in ms. `0` keeps it until closed. Default 5000; errors default to 0 (sticky). */
   duration?: number;
}

/** API returned by {@link useToast}. */
export interface ToastApi {
   /** Show a toast; returns its id. */
   toast: (options: ToastOptions) => number;
   /** Dismiss a toast by id. */
   dismiss: (id: number) => void;
}

interface ToastItem {
   id: number;
   message: ReactNode;
   variant: ToastVariant;
   duration: number;
}

const MAX_TOASTS = 3;
const DEFAULT_DURATION = 5000;

const ToastContext = createContext<ToastApi | null>(null);

const VARIANT_CLASSES: Record<ToastVariant, string> = {
   success: "bg-status-free-bg text-status-free-fg",
   error: "bg-destructive text-destructive-foreground [--focus-halo:var(--destructive)] [--ring:var(--on-dark)]",
   info: "bg-card text-card-foreground",
};

/** Props for {@link ToastProvider}. */
export interface ToastProviderProps {
   children: ReactNode;
   /** Accessible label for the close button. Must be translated by the caller (this component has no i18n). */
   closeLabel: string;
}

/**
 * Provides toasts to the tree and renders the stack (max 3, oldest dropped). Errors use the
 * destructive fill with white text and are announced via an assertive live region; the other
 * variants use a polite one. Auto-dismiss pauses on hover and focus.
 */
export function ToastProvider({ children, closeLabel }: ToastProviderProps) {
   const [items, setItems] = useState<ToastItem[]>([]);
   const nextId = useRef(1);

   const dismiss = useCallback((id: number) => {
      setItems((prev) => prev.filter((item) => item.id !== id));
   }, []);

   const toast = useCallback((options: ToastOptions) => {
      const id = nextId.current++;
      const item: ToastItem = {
         id,
         message: options.message,
         variant: options.variant ?? "info",
         duration: options.duration ?? (options.variant === "error" ? 0 : DEFAULT_DURATION),
      };
      setItems((prev) => {
         const next = [...prev, item];
         // Over the limit: drop the oldest non-error toast first; errors only if all are errors.
         while (next.length > MAX_TOASTS) {
            const idx = next.findIndex((t) => t.variant !== "error");
            next.splice(idx === -1 ? 0 : idx, 1);
         }
         return next;
      });
      return id;
   }, []);

   const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

   return (
      <ToastContext.Provider value={api}>
         {children}
         {/* Two permanent live regions (they must exist before content is added to be announced). */}
         <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end">
            <div
               role="status"
               aria-live="polite"
               className="flex w-full flex-col items-center gap-2 sm:items-end"
            >
               {items
                  .filter((item) => item.variant !== "error")
                  .map((item) => (
                     <ToastView key={item.id} item={item} closeLabel={closeLabel} onClose={dismiss} />
                  ))}
            </div>
            <div
               role="alert"
               aria-live="assertive"
               className="flex w-full flex-col items-center gap-2 sm:items-end"
            >
               {items
                  .filter((item) => item.variant === "error")
                  .map((item) => (
                     <ToastView key={item.id} item={item} closeLabel={closeLabel} onClose={dismiss} />
                  ))}
            </div>
         </div>
      </ToastContext.Provider>
   );
}

function ToastView({
   item,
   closeLabel,
   onClose,
}: {
   item: ToastItem;
   closeLabel: string;
   onClose: (id: number) => void;
}) {
   const { id, duration } = item;
   const [hovered, setHovered] = useState(false);
   const [focused, setFocused] = useState(false);
   const paused = hovered || focused;
   const remaining = useRef(duration);
   const startedAt = useRef(0);
   // Auto-dismiss is paused while hovered or focused; resuming continues with the time left.
   useEffect(() => {
      if (duration <= 0 || paused) return;
      startedAt.current = Date.now();
      const timer = window.setTimeout(() => onClose(id), Math.max(remaining.current, 0));
      return () => {
         window.clearTimeout(timer);
         remaining.current -= Date.now() - startedAt.current;
      };
   }, [id, duration, paused, onClose]);

   return (
      <div
         onMouseEnter={() => setHovered(true)}
         onMouseLeave={() => setHovered(false)}
         onFocus={() => setFocused(true)}
         onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
         }}
         className={cn(
            "pointer-events-auto flex w-full max-w-sm items-start gap-3 border-(length:--frame) border-line px-4 py-3 shadow-hard-sm",
            VARIANT_CLASSES[item.variant],
         )}
      >
         <div className="min-w-0 flex-1 py-1.5 text-sm font-medium">{item.message}</div>
         <button
            type="button"
            onClick={() => onClose(id)}
            aria-label={closeLabel}
            className="focus-ring -mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
         >
            <X aria-hidden="true" className="h-5 w-5" />
         </button>
      </div>
   );
}

/** Access the toast API. Must be used inside {@link ToastProvider}. */
// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastApi {
   const ctx = useContext(ToastContext);
   if (!ctx) throw new Error("useToast must be used within a ToastProvider");
   return ctx;
}
