import { X } from "lucide-react";
import type { ReactNode } from "react";

type AdminSidePanelProps = {
   title: string;
   onClose: () => void;
   children: ReactNode;
};

export function AdminSidePanel({ title, onClose, children }: AdminSidePanelProps) {
   return (
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-2xl">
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
   );
}
