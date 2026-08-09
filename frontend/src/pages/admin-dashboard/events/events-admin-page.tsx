import { Fragment, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { newsEventsApi } from "../../homepage/news-events/news-events-api";
import type {
   NewsEventCreateRequest,
   NewsEventResponse,
} from "../../homepage/news-events/news-events-dto";
import { useCrudResource } from "../use-crud-resource";
import { AdminModalActions } from "../components/admin-modal";
import { AdminSidePanel } from "../components/admin-side-panel";
import ConfirmDialog from "../components/confirm-dialog";
import {
   AdminTextAreaField,
   AdminTextField,
} from "../components/admin-form-fields";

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

type EventsTableProps = {
   events: NewsEventResponse[];
   onEdit: (event: NewsEventResponse) => void;
   onDelete: (event: NewsEventResponse) => void;
};

function EventsTable({ events, onEdit, onDelete }: EventsTableProps) {
   return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
         <table className="w-full table-fixed text-sm">
            <colgroup>
               <col className="w-24" />
               <col />
               <col className="w-32" />
               <col className="w-20" />
               <col className="w-16" />
            </colgroup>
            <thead>
               <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3" aria-hidden="true" />
                  <th className="px-4 py-3">Title</th>
                  <th className="whitespace-nowrap px-4 py-3">Date</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                     Sort
                  </th>
                  <th className="px-4 py-3" aria-hidden="true" />
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {events.map((event) => (
                  <tr
                     key={event.id}
                     onClick={() => onEdit(event)}
                     className="cursor-pointer hover:bg-slate-50"
                  >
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
                           <p className="text-xs text-slate-500">
                              {event.description}
                           </p>
                        )}
                     </td>
                     <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {event.eventDate}
                     </td>
                     <td className="whitespace-nowrap px-4 py-3 text-right text-slate-500">
                        {event.sortOrder}
                     </td>
                     <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                           <button
                              onClick={(e) => {
                                 e.stopPropagation();
                                 onDelete(event);
                              }}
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
   );
}

export default function EventsAdminPage() {
   const {
      items: events,
      loading,
      error,
      setError,
      addItem,
      replaceItem,
      removeItem,
   } = useCrudResource<NewsEventResponse>(newsEventsApi.get);

   const [editingEvent, setEditingEvent] = useState<NewsEventResponse | null>(
      null,
   );
   const [formOpen, setFormOpen] = useState(false);
   const [form, setForm] = useState<EditFormState>(EMPTY_FORM);
   const [saving, setSaving] = useState(false);
   const [pendingDeleteEvent, setPendingDeleteEvent] =
      useState<NewsEventResponse | null>(null);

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
            const updated = await newsEventsApi.update(
               editingEvent.id,
               request,
            );
            replaceItem(updated);
         } else {
            const created = await newsEventsApi.create(request);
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
         await newsEventsApi.remove(id);
         removeItem(id);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Delete failed.");
      }
   };

   const todayIsoDate = new Date().toISOString().slice(0, 10);
   const upcomingEvents = events
      .filter((event) => event.eventDate >= todayIsoDate)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
   const pastEvents = events
      .filter((event) => event.eventDate < todayIsoDate)
      .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

   return (
      <Fragment>
      <div className="min-h-screen bg-slate-50 text-slate-900">
         <div className="border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between px-8 py-6">
               <div>
                  <h1 className="text-xl font-semibold tracking-tight">
                     Events
                  </h1>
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
               <div className="flex flex-col gap-8">
                  <div>
                     <h2 className="mb-3 text-sm font-semibold text-slate-700">
                        Upcoming events
                     </h2>
                     {upcomingEvents.length === 0 ? (
                        <p className="text-sm text-slate-500">
                           No upcoming events.
                        </p>
                     ) : (
                        <EventsTable
                           events={upcomingEvents}
                           onEdit={openEdit}
                           onDelete={setPendingDeleteEvent}
                        />
                     )}
                  </div>

                  {pastEvents.length > 0 && (
                     <div>
                        <h2 className="mb-3 text-sm font-semibold text-slate-700">
                           Past events
                        </h2>
                        <EventsTable
                           events={pastEvents}
                           onEdit={openEdit}
                           onDelete={setPendingDeleteEvent}
                        />
                     </div>
                  )}
               </div>
            )}
         </div>

         {formOpen && (
            <AdminSidePanel
               title={editingEvent ? "Edit event" : "New event"}
               onClose={closeForm}
            >
               {form.imageUrl && (
                  <img
                     src={form.imageUrl}
                     alt=""
                     className="mb-4 h-32 w-full rounded-md object-cover"
                  />
               )}

               <form onSubmit={handleSave}>
                  <AdminTextField
                     label="Title"
                     type="text"
                     value={form.title}
                     onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                     }
                     required
                  />

                  <AdminTextField
                     label="Date"
                     type="date"
                     value={form.eventDate}
                     onChange={(e) =>
                        setForm({ ...form, eventDate: e.target.value })
                     }
                     required
                  />

                  <AdminTextField
                     label="Photo URL"
                     type="url"
                     value={form.imageUrl}
                     onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                     }
                     required
                  />

                  <AdminTextAreaField
                     label="Description"
                     value={form.description}
                     onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                     }
                     rows={3}
                  />

                  <AdminTextField
                     label="Sort order"
                     type="number"
                     value={form.sortOrder}
                     onChange={(e) =>
                        setForm({ ...form, sortOrder: Number(e.target.value) })
                     }
                     containerClassName="mb-4 block text-xs font-medium text-slate-600"
                  />

                  <AdminModalActions onCancel={closeForm} saving={saving} />
               </form>
            </AdminSidePanel>
         )}
      </div>

      {pendingDeleteEvent && (
         <ConfirmDialog
            title="Delete event"
            message={`Delete "${pendingDeleteEvent.title}"? This cannot be undone.`}
            detail={pendingDeleteEvent.eventDate}
            onCancel={() => setPendingDeleteEvent(null)}
            onConfirm={() => {
               handleDelete(pendingDeleteEvent.id);
               setPendingDeleteEvent(null);
            }}
         />
      )}
      </Fragment>
   );
}
