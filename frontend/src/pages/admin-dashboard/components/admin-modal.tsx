import { X } from "lucide-react";
import type { ReactNode } from "react";

type AdminModalProps = {
   title: string;
   onClose: () => void;
   children: ReactNode;
};

export function AdminModal({ title, onClose, children }: AdminModalProps) {
   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
         <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
               <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
               <button
                  onClick={onClose}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Close"
               >
                  <X className="h-4 w-4" />
               </button>
            </div>
            {children}
         </div>
      </div>
   );
}

type AdminModalActionsProps = {
   onCancel: () => void;
   saving: boolean;
   saveLabel?: string;
};

export function AdminModalActions({
   onCancel,
   saving,
   saveLabel = "Save",
}: AdminModalActionsProps) {
   return (
      <div className="flex gap-2">
         <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
         >
            Cancel
         </button>
         <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
         >
            {saving ? "Saving..." : saveLabel}
         </button>
      </div>
   );
}
