import { useState } from "react";
import { Pencil, Trash2, UploadCloud } from "lucide-react";
import { assetUrl, galleryApi } from "../../../media/gallery-api";
import type {
   GalleryCategory,
   GalleryImageResponse,
   GalleryImageUpdateRequest,
} from "../../../media/gallery-dto";
import { useCrudResource } from "../use-crud-resource";
import { AdminModal, AdminModalActions } from "../components/admin-modal";
import { AdminSelectField, AdminTextField } from "../components/admin-form-fields";

const CATEGORIES: { value: GalleryCategory; label: string }[] = [
   { value: "HERO", label: "Hero background" },
   { value: "OBSTACLE", label: "Park obstacles" },
   { value: "GALLERY", label: "Homepage gallery" },
   { value: "EVENT", label: "Events" },
];

const OBSTACLE_SLOTS = ["0", "1", "2", "3"];
const OBSTACLE_SLOT_OPTIONS = OBSTACLE_SLOTS.map((slot, i) => ({
   value: slot,
   label: `Obstacle ${i + 1}`,
}));

type EditFormState = {
   slotKey: string;
   title: string;
   altText: string;
   sortOrder: number;
};

export default function MediaLibraryPage() {
   const {
      items: images,
      loading,
      error,
      setError,
      addItem,
      replaceItem,
      removeItem,
   } = useCrudResource<GalleryImageResponse>(galleryApi.get);

   const [uploadCategory, setUploadCategory] = useState<GalleryCategory>("HERO");
   const [file, setFile] = useState<File | null>(null);
   const [slotKey, setSlotKey] = useState("0");
   const [title, setTitle] = useState("");
   const [altText, setAltText] = useState("");
   const [sortOrder, setSortOrder] = useState(0);
   const [uploading, setUploading] = useState(false);

   const [editingImage, setEditingImage] = useState<GalleryImageResponse | null>(null);
   const [editForm, setEditForm] = useState<EditFormState | null>(null);
   const [saving, setSaving] = useState(false);

   const handleUpload = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!file) return;

      setUploading(true);
      setError(null);
      try {
         const created = await galleryApi.upload({
            file,
            category: uploadCategory,
            slotKey: uploadCategory === "OBSTACLE" ? slotKey : undefined,
            title: title || undefined,
            altText: altText || undefined,
            sortOrder,
         });
         addItem(created);
         setFile(null);
         setTitle("");
         setAltText("");
         setSortOrder(0);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Upload failed.");
      } finally {
         setUploading(false);
      }
   };

   const handleDelete = async (id: string) => {
      try {
         await galleryApi.remove(id);
         removeItem(id);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Delete failed.");
      }
   };

   const openEdit = (image: GalleryImageResponse) => {
      setEditingImage(image);
      setEditForm({
         slotKey: image.slotKey ?? "",
         title: image.title ?? "",
         altText: image.altText ?? "",
         sortOrder: image.sortOrder,
      });
   };

   const closeEdit = () => {
      setEditingImage(null);
      setEditForm(null);
   };

   const handleSaveEdit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingImage || !editForm) return;

      setSaving(true);
      setError(null);
      try {
         const request: GalleryImageUpdateRequest = {
            slotKey: editForm.slotKey || null,
            title: editForm.title || null,
            altText: editForm.altText || null,
            sortOrder: editForm.sortOrder,
         };
         const updated = await galleryApi.update(editingImage.id, request);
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
               <h1 className="text-xl font-semibold tracking-tight">Media Library</h1>
               <p className="text-sm text-slate-500">
                  Upload and manage the images shown on the public site.
               </p>
            </div>
         </div>

         <div className="px-8 py-8">
            {error && (
               <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
               </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
               {/* Upload form */}
               <form
                  onSubmit={handleUpload}
                  className="h-fit rounded-xl border border-slate-200 bg-white p-5"
               >
                  <h2 className="mb-4 text-sm font-semibold text-slate-900">
                     Upload new image
                  </h2>

                  <AdminSelectField
                     label="Category"
                     value={uploadCategory}
                     onChange={setUploadCategory}
                     options={CATEGORIES}
                  />

                  <label className="mb-3 block text-xs font-medium text-slate-600">
                     Image file
                     <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        className="mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium"
                        required
                     />
                  </label>

                  {uploadCategory === "OBSTACLE" && (
                     <AdminSelectField
                        label="Obstacle slot"
                        value={slotKey}
                        onChange={setSlotKey}
                        options={OBSTACLE_SLOT_OPTIONS}
                     />
                  )}

                  <AdminTextField
                     label="Title (optional)"
                     type="text"
                     value={title}
                     onChange={(e) => setTitle(e.target.value)}
                  />

                  <AdminTextField
                     label="Alt text (optional)"
                     type="text"
                     value={altText}
                     onChange={(e) => setAltText(e.target.value)}
                  />

                  <AdminTextField
                     label="Sort order"
                     type="number"
                     value={sortOrder}
                     onChange={(e) => setSortOrder(Number(e.target.value))}
                     containerClassName="mb-4 block text-xs font-medium text-slate-600"
                  />

                  <button
                     type="submit"
                     disabled={!file || uploading}
                     className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
                  >
                     <UploadCloud className="h-4 w-4" />
                     {uploading ? "Uploading..." : "Upload"}
                  </button>
               </form>

               {/* Image list, grouped by category */}
               <div className="space-y-8">
                  {loading ? (
                     <p className="text-sm text-slate-500">Loading images...</p>
                  ) : images.length === 0 ? (
                     <p className="text-sm text-slate-500">
                        No images uploaded yet.
                     </p>
                  ) : (
                     CATEGORIES.map(({ value, label }) => {
                        const categoryImages = images.filter(
                           (image) => image.category === value,
                        );
                        if (categoryImages.length === 0) return null;

                        return (
                           <div key={value}>
                              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                                 {label}
                                 <span className="ml-2 text-xs font-normal text-slate-400">
                                    {categoryImages.length}
                                 </span>
                              </h2>
                              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                 {categoryImages.map((image) => (
                                    <div
                                       key={image.id}
                                       className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                    >
                                       <img
                                          src={assetUrl(image.filePath)}
                                          alt={image.altText ?? ""}
                                          className="h-40 w-full object-cover"
                                       />
                                       <div className="flex items-start justify-between gap-2 p-3">
                                          <div className="min-w-0">
                                             <p className="truncate text-sm font-medium text-slate-900">
                                                {image.title || "Untitled"}
                                             </p>
                                             <p className="text-xs text-slate-500">
                                                {image.slotKey
                                                   ? `Slot ${image.slotKey} · `
                                                   : ""}
                                                Sort {image.sortOrder}
                                             </p>
                                          </div>
                                          <div className="flex shrink-0 items-center gap-1">
                                             <button
                                                onClick={() => openEdit(image)}
                                                className="rounded-md p-1.5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                                                aria-label="Edit image"
                                             >
                                                <Pencil className="h-4 w-4" />
                                             </button>
                                             <button
                                                onClick={() => handleDelete(image.id)}
                                                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                                aria-label="Delete image"
                                             >
                                                <Trash2 className="h-4 w-4" />
                                             </button>
                                          </div>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           </div>
                        );
                     })
                  )}
               </div>
            </div>
         </div>

         {editingImage && editForm && (
            <AdminModal title="Edit image" onClose={closeEdit}>
               <img
                  src={assetUrl(editingImage.filePath)}
                  alt={editingImage.altText ?? ""}
                  className="mb-4 h-32 w-full rounded-md object-cover"
               />

               <form onSubmit={handleSaveEdit}>
                  {editingImage.category === "OBSTACLE" && (
                     <AdminSelectField
                        label="Obstacle slot"
                        value={editForm.slotKey}
                        onChange={(value) => setEditForm({ ...editForm, slotKey: value })}
                        options={OBSTACLE_SLOT_OPTIONS}
                     />
                  )}

                  <AdminTextField
                     label="Title"
                     type="text"
                     value={editForm.title}
                     onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  />

                  <AdminTextField
                     label="Alt text"
                     type="text"
                     value={editForm.altText}
                     onChange={(e) => setEditForm({ ...editForm, altText: e.target.value })}
                  />

                  <AdminTextField
                     label="Sort order"
                     type="number"
                     value={editForm.sortOrder}
                     onChange={(e) =>
                        setEditForm({ ...editForm, sortOrder: Number(e.target.value) })
                     }
                     containerClassName="mb-4 block text-xs font-medium text-slate-600"
                  />

                  <AdminModalActions onCancel={closeEdit} saving={saving} />
               </form>
            </AdminModal>
         )}
      </div>
   );
}
