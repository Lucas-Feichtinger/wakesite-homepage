import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { newsEventsApi } from "../../homepage/news-events/news-events-api";
import type {
   NewsEventCreateRequest,
   NewsEventResponse,
} from "../../homepage/news-events/news-events-dto";

type EditFormState = {
   title: string;
   eventDate: string;
   description: string;
   imageUrl: string;
   sortOrder: number;
};

const EMPTY_FORM: EditFormState = {
   title: "",
   eventDate: new Date().toISOString().slice(0, 10),
   description: "",
   imageUrl: "",
   sortOrder: 0,
};

export default function EventsAdminPage() {
   const [events, setEvents] = useState<NewsEventResponse[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const [editingEvent, setEditingEvent] = useState<NewsEventResponse | null>(null);
   const [formOpen, setFormOpen] = useState(false);
   const [form, setForm] = useState<EditFormState>(EMPTY_FORM);
   const [saving, setSaving] = useState(false);

   const loadEvents = () => {
      setLoading(true);
      setError(null);
      newsEventsApi
         .get()
         .then(setEvents)
         .catch((err) => setError(err.message))
         .finally(() => setLoading(false));
   };

   useEffect(() => {
      loadEvents();
   }, []);

   const openCreate = () => {
      setEditingEvent(null);
      setForm({ ...EMPTY_FORM, sortOrder: events.length });
      setFormOpen(true);
   };

   const openEdit = (event: NewsEventResponse) => {
      setEditingEvent(event);
      setForm({
         title: event.title,
         eventDate: event.eventDate,
         description: event.description,
         imageUrl: event.imageUrl,
         sortOrder: event.sortOrder,
      });
      setFormOpen(true);
   };

   const closeForm = () => {
      setFormOpen(false);
      setEditingEvent(null);
      setForm(EMPTY_FORM);
   };

   const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();

      setSaving(true);
      setError(null);
      try {
         const request: NewsEventCreateRequest = { ...form };
         if (editingEvent) {
            const updated = await newsEventsApi.update(editingEvent.id, request);
            setEvents((prev) =>
               prev.map((event) => (event.id === updated.id ? updated : event)),
            );
         } else {
            const created = await newsEventsApi.create(request);
            setEvents((prev) => [...prev, created]);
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
         await newsEventsApi.remove(id);
         setEvents((prev) => prev.filter((event) => event.id !== id));
      } catch (err) {
         setError(err instanceof Error ? err.message : "Delete failed.");
      }
   };

   return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between px-8 py-6">
               <div>
                  <h1 className="text-xl font-semibold tracking-tight">Events</h1>
                  <p className="text-sm text-slate-500">
                     Manage upcoming events and their photos.
                  </p>
               </div>
               <button
                  onClick={openCreate}
                  className="flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
               >
                  <Plus className="h-4 w-4" />
                  New event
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
               <p className="text-sm text-slate-500">Loading events...</p>
            ) : events.length === 0 ? (
               <p className="text-sm text-slate-500">No events yet.</p>
            ) : (
               <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-sm">
                     <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                           <th className="px-4 py-3" aria-hidden="true" />
                           <th className="px-4 py-3">Title</th>
                           <th className="px-4 py-3">Date</th>
                           <th className="px-4 py-3 text-right">Sort</th>
                           <th className="px-4 py-3" aria-hidden="true" />
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                        {events.map((event) => (
                           <tr key={event.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                 <img
                                    src={event.imageUrl}
                                    alt={event.title}
                                    className="h-12 w-16 rounded-md object-cover"
                                 />
                              </td>
                              <td className="px-4 py-3">
                                 <p className="font-medium text-slate-900">
                                    {event.title}
                                 </p>
                                 {event.description && (
                                    <p className="max-w-md truncate text-xs text-slate-500">
                                       {event.description}
                                    </p>
                                 )}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                 {event.eventDate}
                              </td>
                              <td className="px-4 py-3 text-right text-slate-500">
                                 {event.sortOrder}
                              </td>
                              <td className="px-4 py-3 text-right">
                                 <div className="flex justify-end gap-1">
                                    <button
                                       onClick={() => openEdit(event)}
                                       className="rounded-md p-1.5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                                       aria-label="Edit event"
                                    >
                                       <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                       onClick={() => handleDelete(event.id)}
                                       className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                       aria-label="Delete event"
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
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
               <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
                  <div className="mb-4 flex items-center justify-between">
                     <h2 className="text-sm font-semibold text-slate-900">
                        {editingEvent ? "Edit event" : "New event"}
                     </h2>
                     <button
                        onClick={closeForm}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close"
                     >
                        <X className="h-4 w-4" />
                     </button>
                  </div>

                  {form.imageUrl && (
                     <img
                        src={form.imageUrl}
                        alt=""
                        className="mb-4 h-32 w-full rounded-md object-cover"
                     />
                  )}

                  <form onSubmit={handleSave}>
                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Title
                        <input
                           type="text"
                           value={form.title}
                           onChange={(e) => setForm({ ...form, title: e.target.value })}
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                           required
                        />
                     </label>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Date
                        <input
                           type="date"
                           value={form.eventDate}
                           onChange={(e) =>
                              setForm({ ...form, eventDate: e.target.value })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                           required
                        />
                     </label>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Photo URL
                        <input
                           type="url"
                           value={form.imageUrl}
                           onChange={(e) =>
                              setForm({ ...form, imageUrl: e.target.value })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                           required
                        />
                     </label>

                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Description
                        <textarea
                           value={form.description}
                           onChange={(e) =>
                              setForm({ ...form, description: e.target.value })
                           }
                           rows={3}
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        />
                     </label>

                     <label className="mb-4 block text-xs font-medium text-slate-600">
                        Sort order
                        <input
                           type="number"
                           value={form.sortOrder}
                           onChange={(e) =>
                              setForm({ ...form, sortOrder: Number(e.target.value) })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        />
                     </label>

                     <div className="flex gap-2">
                        <button
                           type="button"
                           onClick={closeForm}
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
