import { useEffect, useMemo, useState } from "react";
import { Pencil, Search, X } from "lucide-react";
import { usersApi } from "./users-api";
import type { UserAdminResponse, UserAdminUpdateRequest, UserRole } from "./users-dto";

const ROLES: UserRole[] = ["CUSTOMER", "EMPLOYEE", "ADMIN"];

type EditFormState = {
   role: UserRole;
   enabled: boolean;
};

export default function UsersAdminPage() {
   const [users, setUsers] = useState<UserAdminResponse[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [search, setSearch] = useState("");

   const [editingUser, setEditingUser] = useState<UserAdminResponse | null>(null);
   const [editForm, setEditForm] = useState<EditFormState | null>(null);
   const [saving, setSaving] = useState(false);

   const loadUsers = () => {
      setLoading(true);
      setError(null);
      usersApi
         .get()
         .then(setUsers)
         .catch((err) => setError(err.message))
         .finally(() => setLoading(false));
   };

   useEffect(() => {
      loadUsers();
   }, []);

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
         setUsers((prev) =>
            prev.map((user) => (user.id === updated.id ? updated : user)),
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
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
               <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
                  <div className="mb-4 flex items-center justify-between">
                     <h2 className="text-sm font-semibold text-slate-900">
                        Edit user
                     </h2>
                     <button
                        onClick={closeEdit}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close"
                     >
                        <X className="h-4 w-4" />
                     </button>
                  </div>

                  <p className="mb-4 text-sm text-slate-500">{editingUser.email}</p>

                  <form onSubmit={handleSaveEdit}>
                     <label className="mb-3 block text-xs font-medium text-slate-600">
                        Role
                        <select
                           value={editForm.role}
                           onChange={(e) =>
                              setEditForm({ ...editForm, role: e.target.value as UserRole })
                           }
                           className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        >
                           {ROLES.map((role) => (
                              <option key={role} value={role}>
                                 {role}
                              </option>
                           ))}
                        </select>
                     </label>

                     <label className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-600">
                        <input
                           type="checkbox"
                           checked={editForm.enabled}
                           onChange={(e) =>
                              setEditForm({ ...editForm, enabled: e.target.checked })
                           }
                           className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                        />
                        Account enabled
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
