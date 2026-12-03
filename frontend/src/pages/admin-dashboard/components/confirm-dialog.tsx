/**
 * Modal confirm dialog. `confirmLabel` defaults to "Delete"; set `cancelLabel` (default "Cancel") to something
 * like "Keep" when "Cancel" would be confusable with the action being confirmed (e.g. cancelling a booking).
 */
type Props = {
   title: string;
   message: string;
   detail?: string;
   confirmLabel?: string;
   cancelLabel?: string;
   onConfirm: () => void;
   onCancel: () => void;
};

export default function ConfirmDialog({
   title,
   message,
   detail,
   confirmLabel = "Delete",
   cancelLabel = "Cancel",
   onConfirm,
   onCancel,
}: Props) {
   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
         <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
            <p className="mt-2 text-sm text-gray-600">{message}</p>
            {detail && <p className="mt-1 text-xs font-medium text-gray-500">{detail}</p>}
            <div className="mt-4 flex justify-end gap-2">
               <button
                  type="button"
                  onClick={onCancel}
                  className="rounded border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
               >
                  {cancelLabel}
               </button>
               <button
                  type="button"
                  onClick={onConfirm}
                  className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
               >
                  {confirmLabel}
               </button>
            </div>
         </div>
      </div>
   );
}
