import { useMemo, useState } from "react";
import { Pencil, Search } from "lucide-react";
import { usersApi } from "./users-api";
import type { UserAdminResponse, UserAdminUpdateRequest, UserRole } from "./users-dto";
import { useCrudResource } from "../use-crud-resource";
import { AdminModal, AdminModalActions } from "../components/admin-modal";
import { AdminCheckboxField, AdminSelectField } from "../components/admin-form-fields";

const ROLES: { value: UserRole; label: string }[] = [
   { value: "CUSTOMER", label: "CUSTOMER" },
   { value: "EMPLOYEE", label: "EMPLOYEE" },
   { value: "ADMIN", label: "ADMIN" },
];

type EditFormState = {
   role: UserRole;
   enabled: boolean;
};

export default function UsersAdminPage() {
   const { items: users, loading, error, setError, replaceItem } =
      useCrudResource<UserAdminResponse>(usersApi.get);
   const [search, setSearch] = useState("");

   const [editingUser, setEditingUser] = useState<UserAdminResponse | null>(null);
   const [editForm, setEditForm] = useState<EditFormState | null>(null);
   const [saving, setSaving] = useState(false);

   const filteredUsers = useMemo(() => {
      const query = search.trim().toLowerCase();
      if (!query) return users;
      return users.filter((user) =>
         [user.email, user.firstName, user.lastName]
            .join(" ")
            .toLowerCase()
            .includes(query),
      );
   }, [users, search]);

   const openEdit = (user: UserAdminResponse) => {
      setEditingUser(user);
      setEditForm({ role: user.role, enabled: user.enabled });
   };

   const closeEdit = () => {
      setEditingUser(null);
      setEditForm(null);
   };

   const handleSaveEdit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingUser || !editForm) return;

      setSaving(true);
      setError(null);
      try {
         const request: UserAdminUpdateRequest = { ...editForm };
         const updated = await usersApi.update(editingUser.id, request);
         replaceItem(updated);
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
               <h1 className="text-xl font-semibold tracking-tight">Users</h1>
               <p className="text-sm text-slate-500">
                  Search users, change roles, enable or disable accounts.
               </p>
            </div>
         </div>

         <div className="px-8 py-8">
            {error && (
               <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
               </div>
            )}

            <div className="mb-4 max-w-sm">
               <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                     type="text"
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     placeholder="Search by name or email"
                     className="block w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
                  />
               </div>
            </div>

            {loading ? (
               <p className="text-sm text-slate-500">Loading users...</p>
            ) : filteredUsers.length === 0 ? (
               <p className="text-sm text-slate-500">No users found.</p>
            ) : (
               <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-sm">
                     <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                           <th className="px-4 py-3">Name</th>
                           <th className="px-4 py-3">Email</th>
                           <th className="px-4 py-3">Phone</th>
                           <th className="px-4 py-3">Role</th>
                           <th className="px-4 py-3">Status</th>
                           <th className="px-4 py-3" aria-hidden="true" />
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                        {filteredUsers.map((user) => (
                           <tr key={user.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-medium text-slate-900">
                                 {[user.firstName, user.lastName].filter(Boolean).join(" ") || "—"}
                              </td>
                              <td className="px-4 py-3 text-slate-600">{user.email}</td>
                              <td className="px-4 py-3 text-slate-600">{user.phone || "—"}</td>
                              <td className="px-4 py-3 text-slate-600">{user.role}</td>
                              <td className="px-4 py-3">
                                 <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                       user.enabled
                                          ? "bg-green-50 text-green-700"
                                          : "bg-red-50 text-red-700"
                                    }`}
                                 >
                                    {user.enabled ? "Enabled" : "Disabled"}
                                 </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                 <button
                                    onClick={() => openEdit(user)}
                                    className="rounded-md p-1.5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                                    aria-label="Edit user"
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

         {editingUser && editForm && (
            <AdminModal title="Edit user" onClose={closeEdit}>
               <p className="mb-4 text-sm text-slate-500">{editingUser.email}</p>

               <form onSubmit={handleSaveEdit}>
                  <AdminSelectField
                     label="Role"
                     value={editForm.role}
                     onChange={(value) => setEditForm({ ...editForm, role: value })}
                     options={ROLES}
                  />

                  <AdminCheckboxField
                     label="Account enabled"
                     checked={editForm.enabled}
                     onChange={(e) => setEditForm({ ...editForm, enabled: e.target.checked })}
                  />

                  <AdminModalActions onCancel={closeEdit} saving={saving} />
               </form>
            </AdminModal>
         )}
      </div>
   );
}
