import { useEffect, useState } from "react";
import { Pencil, X } from "lucide-react";
import { pricesApi } from "../../homepage/prices/prices-api";
import type {
   BookingType,
   PriceResponse,
   PriceUpdateRequest,
} from "../../homepage/prices/prices-dto";

const BOOKING_TYPES: BookingType[] = ["CALENDAR", "RENTAL", "DIRECT"];

function parsePriceValue(formatted: string): number {
   const numeric = formatted.replace(/[^\d,.-]/g, "").replace(",", ".");
   return Number(numeric) || 0;
}

type EditFormState = {
   name: string;
   priceChild: number;
   priceAdult: number;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};

export default function PricesAdminPage() {
   const [prices, setPrices] = useState<PriceResponse[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const [editingPrice, setEditingPrice] = useState<PriceResponse | null>(null);
   const [editForm, setEditForm] = useState<EditFormState | null>(null);
   const [saving, setSaving] = useState(false);

   const loadPrices = () => {
      setLoading(true);
      setError(null);
      pricesApi
         .get()
         .then(setPrices)
         .catch((err) => setError(err.message))
         .finally(() => setLoading(false));
   };

   useEffect(() => {
      loadPrices();
   }, []);

   const openEdit = (price: PriceResponse) => {
      setEditingPrice(price);
      setEditForm({
         name: price.name,
         priceChild: parsePriceValue(price.priceChild),
         priceAdult: parsePriceValue(price.priceAdult),
         hours: price.hours,
         sortOrder: price.sortOrder,
         description: price.description,
         bookingType: price.bookingType,
      });
   };

   const closeEdit = () => {
      setEditingPrice(null);
      setEditForm(null);
   };

   const handleSaveEdit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingPrice || !editForm) return;

      setSaving(true);
      setError(null);
      try {
         const request: PriceUpdateRequest = { ...editForm };
         const updated = await pricesApi.update(editingPrice.id, request);
         setPrices((prev) =>
            prev.map((price) => (price.id === updated.id ? updated : price)),
         );
         closeEdit();
      } catch (err) {
         setError(err instanceof Error ? err.message : "Update failed.");
      } finally {
         setSaving(false);
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="px-8 py-6">
               <h1 className="text-xl font-semibold tracking-tight">Prices</h1>
               <p className="text-sm text-slate-500">
                  Manage session pricing and packages.
               </p>
            </div>
         </div>

         <div className="px-8 py-8">
            {error && (
               <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
               </div>
            )}

            {loading ? (
               <p className="text-sm text-slate-500">Loading prices...</p>
            ) : prices.length === 0 ? (
               <p className="text-sm text-slate-500">No prices configured.</p>
            ) : (
               <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-sm">
                     <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                           <th className="px-4 py-3">Name</th>
                           <th className="px-4 py-3">Type</th>
                           <th className="px-4 py-3">Hours</th>
                           <th className="px-4 py-3 text-right">Child</th>
                           <th className="px-4 py-3 text-right">Adult</th>
                           <th className="px-4 py-3 text-right">Sort</th>
                           <th className="px-4 py-3" aria-hidden="true" />
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                        {prices.map((price) => (
                           <tr key={price.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                 <p className="font-medium text-slate-900">
                                    {price.name}
                                 </p>
                                 {price.description && (
                                    <p className="max-w-md truncate text-xs text-slate-500">
                                       {price.description}
                                    </p>
                                 )}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                 {price.bookingType}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                 {price.hours || "—"}
                              </td>
                              <td className="px-4 py-3 text-right font-medium text-slate-900">
                                 {price.priceChild}
                              </td>
                              <td className="px-4 py-3 text-right font-medium text-slate-900">
                                 {price.priceAdult}
                              </td>
                              <td className="px-4 py-3 text-right text-slate-500">
                                 {price.sortOrder}
                              </td>
                              <td className="px-4 py-3 text-right">
                                 <button
                                    onClick={() => openEdit(price)}
                                    className="rounded-md p-1.5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                                    aria-label="Edit price"
                                 >
                                    <Pencil className="h-4 w-4" />
                                 </button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            )}
         </div>

         {editingPrice && editForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
               <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
                  <div className="mb-4 flex items-center justify-between">
                     <h2 className="text-sm font-semibold text-slate-900">
                        Edit price
                     </h2>
                     <button
                        onClick={closeEdit}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close"
                     >
                        <X className="h-4 w-4" />
                     </button>
                  </div>

                  <form onSubmit={handleSaveEdit}>
                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Name
                        <input
                           type="text"
                           value={editForm.name}
                           onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                           required
                        />
                     </label>

                     <div className="mb-3 grid grid-cols-2 gap-3">
                        <label className="block text-xs font-medium text-slate-600">
                           Price (child)
                           <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editForm.priceChild}
                              onChange={(e) =>
                                 setEditForm({
                                    ...editForm,
                                    priceChild: Number(e.target.value),
                                 })
                              }
                              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                              required
                           />
                        </label>
                        <label className="block text-xs font-medium text-slate-600">
                           Price (adult)
                           <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editForm.priceAdult}
                              onChange={(e) =>
                                 setEditForm({
                                    ...editForm,
                                    priceAdult: Number(e.target.value),
                                 })
                              }
                              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                              required
                           />
                        </label>
                     </div>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Hours
                        <input
                           type="text"
                           value={editForm.hours}
                           onChange={(e) =>
                              setEditForm({ ...editForm, hours: e.target.value })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        />
                     </label>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Booking type
                        <select
                           value={editForm.bookingType}
                           onChange={(e) =>
                              setEditForm({
                                 ...editForm,
                                 bookingType: e.target.value as BookingType,
                              })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        >
                           {BOOKING_TYPES.map((type) => (
                              <option key={type} value={type}>
                                 {type}
                              </option>
                           ))}
                        </select>
                     </label>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Description
                        <textarea
                           value={editForm.description}
                           onChange={(e) =>
                              setEditForm({
                                 ...editForm,
                                 description: e.target.value,
                              })
                           }
                           rows={3}
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        />
                     </label>

                     <label className="mb-4 block text-xs font-medium text-slate-600">
                        Sort order
                        <input
                           type="number"
                           value={editForm.sortOrder}
                           onChange={(e) =>
                              setEditForm({
                                 ...editForm,
                                 sortOrder: Number(e.target.value),
                              })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        />
                     </label>

                     <div className="flex gap-2">
                        <button
                           type="button"
                           onClick={closeEdit}
                           className="flex-1 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={saving}
                           className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                        >
                           {saving ? "Saving..." : "Save"}
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
}
