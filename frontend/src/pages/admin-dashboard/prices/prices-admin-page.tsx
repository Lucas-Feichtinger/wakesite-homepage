import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { pricesApi } from "../../homepage/prices/prices-api";
import type {
   BookingType,
   PriceCreateRequest,
   PriceResponse,
} from "../../homepage/prices/prices-dto";
import { parseEuroAmount } from "../../../utils/currency";
import { useCrudResource } from "../use-crud-resource";
import { AdminModal, AdminModalActions } from "../components/admin-modal";
import {
   AdminSelectField,
   AdminTextAreaField,
   AdminTextField,
} from "../components/admin-form-fields";

const BOOKING_TYPES: { value: BookingType; label: string }[] = [
   { value: "CALENDAR", label: "CALENDAR" },
   { value: "RENTAL", label: "RENTAL" },
   { value: "DIRECT", label: "DIRECT" },
];

type EditFormState = {
   code: string;
   name: string;
   priceChild: number;
   priceAdult: number;
   hours: string;
   sortOrder: number;
   description: string;
   bookingType: BookingType;
};

const EMPTY_FORM: EditFormState = {
   code: "",
   name: "",
   priceChild: 0,
   priceAdult: 0,
   hours: "",
   sortOrder: 0,
   description: "",
   bookingType: "CALENDAR",
};

export default function PricesAdminPage() {
   const {
      items: prices,
      loading,
      error,
      setError,
      addItem,
      replaceItem,
      removeItem,
   } = useCrudResource<PriceResponse>(pricesApi.get);

   const [editingPrice, setEditingPrice] = useState<PriceResponse | null>(null);
   const [formOpen, setFormOpen] = useState(false);
   const [form, setForm] = useState<EditFormState>(EMPTY_FORM);
   const [saving, setSaving] = useState(false);

   const openCreate = () => {
      setEditingPrice(null);
      setForm({ ...EMPTY_FORM, sortOrder: prices.length });
      setFormOpen(true);
   };

   const openEdit = (price: PriceResponse) => {
      setEditingPrice(price);
      setForm({
         code: price.code,
         name: price.name,
         priceChild: parseEuroAmount(price.priceChild),
         priceAdult: parseEuroAmount(price.priceAdult),
         hours: price.hours,
         sortOrder: price.sortOrder,
         description: price.description,
         bookingType: price.bookingType,
      });
      setFormOpen(true);
   };

   const closeForm = () => {
      setFormOpen(false);
      setEditingPrice(null);
      setForm(EMPTY_FORM);
   };

   const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();

      setSaving(true);
      setError(null);
      try {
         if (editingPrice) {
            const updated = await pricesApi.update(editingPrice.id, form);
            replaceItem(updated);
         } else {
            const request: PriceCreateRequest = { ...form };
            const created = await pricesApi.create(request);
            addItem(created);
         }
         closeForm();
      } catch (err) {
         setError(err instanceof Error ? err.message : "Save failed.");
      } finally {
         setSaving(false);
      }
   };

   const handleDelete = async (id: string) => {
      try {
         await pricesApi.remove(id);
         removeItem(id);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Delete failed.");
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between px-8 py-6">
               <div>
                  <h1 className="text-xl font-semibold tracking-tight">Prices</h1>
                  <p className="text-sm text-slate-500">
                     Manage session pricing and packages.
                  </p>
               </div>
               <button
                  onClick={openCreate}
                  className="flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
               >
                  <Plus className="h-4 w-4" />
                  New price
               </button>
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
                                 <div className="flex justify-end gap-1">
                                    <button
                                       onClick={() => openEdit(price)}
                                       className="rounded-md p-1.5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                                       aria-label="Edit price"
                                    >
                                       <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                       onClick={() => handleDelete(price.id)}
                                       className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                       aria-label="Delete price"
                                    >
                                       <Trash2 className="h-4 w-4" />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            )}
         </div>

         {formOpen && (
            <AdminModal title={editingPrice ? "Edit price" : "New price"} onClose={closeForm}>
               <form onSubmit={handleSave}>
                  {!editingPrice && (
                     <AdminTextField
                        label="Code"
                        type="text"
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        required
                     />
                  )}

                  <AdminTextField
                     label="Name"
                     type="text"
                     value={form.name}
                     onChange={(e) => setForm({ ...form, name: e.target.value })}
                     required
                  />

                  <div className="mb-3 grid grid-cols-2 gap-3">
                     <AdminTextField
                        label="Price (child)"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.priceChild}
                        onChange={(e) => setForm({ ...form, priceChild: Number(e.target.value) })}
                        required
                        containerClassName="block text-xs font-medium text-slate-600"
                     />
                     <AdminTextField
                        label="Price (adult)"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.priceAdult}
                        onChange={(e) => setForm({ ...form, priceAdult: Number(e.target.value) })}
                        required
                        containerClassName="block text-xs font-medium text-slate-600"
                     />
                  </div>

                  <AdminTextField
                     label="Hours"
                     type="text"
                     value={form.hours}
                     onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  />

                  <AdminSelectField
                     label="Booking type"
                     value={form.bookingType}
                     onChange={(value) => setForm({ ...form, bookingType: value })}
                     options={BOOKING_TYPES}
                  />

                  <AdminTextAreaField
                     label="Description"
                     value={form.description}
                     onChange={(e) => setForm({ ...form, description: e.target.value })}
                     rows={3}
                  />

                  <AdminTextField
                     label="Sort order"
                     type="number"
                     value={form.sortOrder}
                     onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                     containerClassName="mb-4 block text-xs font-medium text-slate-600"
                  />

                  <AdminModalActions onCancel={closeForm} saving={saving} />
               </form>
            </AdminModal>
         )}
      </div>
   );
}
