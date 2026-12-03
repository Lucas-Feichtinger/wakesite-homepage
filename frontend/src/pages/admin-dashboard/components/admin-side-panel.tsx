import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

type AdminSidePanelProps = {
   /** Dialog heading; also its accessible name. */
   title: string;
   /** Called on close button, backdrop click and Escape. */
   onClose: () => void;
   children: ReactNode;
   /** Tailwind max-width class for the panel (default `max-w-sm`). */
   widthClass?: string;
};

/**
 * Modal right-hand drawer for admin forms and details.
 * Closes on Escape or backdrop click. On mount, focus moves to the close button and is
 * restored to the previously focused element on unmount.
 */
export function AdminSidePanel({
   title,
   onClose,
   children,
   widthClass = "max-w-sm",
}: AdminSidePanelProps) {
   const titleId = useId();

   const closeRef = useRef<HTMLButtonElement>(null);

   useEffect(() => {
      const previous = document.activeElement as HTMLElement | null;
      closeRef.current?.focus();
      return () => {
         if (previous && document.contains(previous)) previous.focus();
      };
   }, []);

   useEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") onClose();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, [onClose]);

   return (
      <>
         <div
            className="fixed inset-0 z-40 bg-black/30"
            onClick={onClose}
            aria-hidden="true"
         />
         <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`fixed inset-y-0 right-0 z-50 flex w-full ${widthClass} flex-col overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-2xl`}
         >
            <div className="mb-4 flex items-center justify-between">
               <h2
                  id={titleId}
                  className="text-sm font-semibold text-slate-900"
               >
                  {title}
               </h2>
               <button
                  ref={closeRef}
                  onClick={onClose}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Close"
               >
                  <X className="h-4 w-4" />
               </button>
            </div>
            {children}
         </div>
      </>
   );
}
