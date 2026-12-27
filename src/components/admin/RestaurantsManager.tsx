"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Star,
  X,
  Loader2,
  Upload,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Restaurant } from "@/lib/types";
import { restaurantSchema } from "@/lib/validators";
import { formatCurrency, getSafeImageUrl, slugify } from "@/lib/format";

interface RestaurantsManagerProps {
  initialRestaurants: Restaurant[];
}

interface FormState {
  name: string;
  slug: string;
  description: string;
  cuisine_type: string;
  image_url: string;
  address: string;
  delivery_time_min: string;
  delivery_time_max: string;
  delivery_fee: string;
  min_order_amount: string;
  rating_display: string;
  is_featured: boolean;
  is_active: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  slug: "",
  description: "",
  cuisine_type: "",
  image_url: "",
  address: "",
  delivery_time_min: "25",
  delivery_time_max: "40",
  delivery_fee: "1.99",
  min_order_amount: "8",
  rating_display: "4.7",
  is_featured: false,
  is_active: true,
};

export function RestaurantsManager({ initialRestaurants }: RestaurantsManagerProps) {
  const supabase = useMemo(() => createClient(), []);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(initialRestaurants);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Restaurant | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Restaurant | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine_type.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q)
    );
  }, [restaurants, search]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (r: Restaurant) => {
    setEditing(r);
    setForm({
      name: r.name,
      slug: r.slug,
      description: r.description ?? "",
      cuisine_type: r.cuisine_type,
      image_url: r.image_url ?? "",
      address: r.address,
      delivery_time_min: String(r.delivery_time_min),
      delivery_time_max: String(r.delivery_time_max),
      delivery_fee: String(r.delivery_fee),
      min_order_amount: String(r.min_order_amount),
      rating_display: String(r.rating_display),
      is_featured: r.is_featured,
      is_active: r.is_active,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }
    setUploading(true);
    setError(null);
    const ext = file.name.split(".").pop() || "png";
    const filePath = `restaurants/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("food-images")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setError(`Image upload failed: ${uploadError.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("food-images").getPublicUrl(filePath);
    setForm((prev) => ({ ...prev, image_url: data.publicUrl }));
    setUploading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);

    const parsed = restaurantSchema.safeParse({
      ...form,
      slug: form.slug.trim() || slugify(form.name),
    });

    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      setError(firstErr || "Please review the restaurant fields.");
      return;
    }

    setSaving(true);
    const payload = {
      ...parsed.data,
      description: parsed.data.description || null,
      image_url: parsed.data.image_url || null,
    };

    if (editing) {
      const { data, error: updateErr } = await supabase
        .from("restaurants")
        .update(payload)
        .eq("id", editing.id)
        .select("*")
        .single();
      if (updateErr) {
        setError(updateErr.message);
        setSaving(false);
        return;
      }
      setRestaurants((prev) =>
        prev.map((r) => (r.id === editing.id ? (data as Restaurant) : r))
      );
      showToast(`Updated "${data.name}".`);
    } else {
      const { data, error: insertErr } = await supabase
        .from("restaurants")
        .insert(payload)
        .select("*")
        .single();
      if (insertErr) {
        setError(insertErr.message);
        setSaving(false);
        return;
      }
      setRestaurants((prev) => [data as Restaurant, ...prev]);
      showToast(`Added "${data.name}" to CraveNest.`);
    }

    setSaving(false);
    setModalOpen(false);
  };

  const toggleFlag = async (r: Restaurant, field: "is_featured" | "is_active") => {
    if (!supabase) return;
    const nextVal = !r[field];
    const { error: err } = await supabase
      .from("restaurants")
      .update({ [field]: nextVal })
      .eq("id", r.id);
    if (err) {
      showToast(`Update failed: ${err.message}`);
      return;
    }
    setRestaurants((prev) =>
      prev.map((item) => (item.id === r.id ? { ...item, [field]: nextVal } : item))
    );
  };

  const confirmDelete = async () => {
    if (!supabase || !deleteTarget) return;
    setDeleting(true);
    const { error: err } = await supabase
      .from("restaurants")
      .delete()
      .eq("id", deleteTarget.id);
    if (err) {
      showToast(`Delete failed: ${err.message}`);
      setDeleting(false);
      setDeleteTarget(null);
      return;
    }
    setRestaurants((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    showToast(`Deleted "${deleteTarget.name}".`);
    setDeleting(false);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">Catalog</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-teal-deep">
            Restaurant Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-5 py-3 text-sm font-bold text-cream hover:bg-teal-soft transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4 text-orange-warm" />
          Add Restaurant
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B5DCBF] bg-[#DDEFE2] px-4 py-3 text-sm font-semibold text-[#1E5631]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants..."
          className="w-full rounded-full border border-neutral-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:border-teal-deep focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-neutral-border bg-white shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-soft/60 text-xs font-bold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Restaurant</th>
                <th className="px-5 py-3.5">Delivery</th>
                <th className="px-5 py-3.5">Rating</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                    No restaurants found. Click &ldquo;Add Restaurant&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-cream/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getSafeImageUrl(r.image_url)}
                          alt={r.name}
                          className="h-12 w-16 rounded-xl object-cover bg-neutral-soft shrink-0"
                        />
                        <div>
                          <p className="font-display font-bold text-teal-deep">{r.name}</p>
                          <p className="text-xs text-ink-muted">{r.cuisine_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted whitespace-nowrap">
                      <p className="font-semibold text-ink">
                        {r.delivery_time_min}–{r.delivery_time_max} min
                      </p>
                      <p>{formatCurrency(r.delivery_fee)} fee</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-deep">
                        <Star className="h-3.5 w-3.5 fill-orange-warm text-orange-warm" />
                        {Number(r.rating_display).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleFlag(r, "is_featured")}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          r.is_featured
                            ? "bg-orange-warm text-teal-deep"
                            : "bg-neutral-soft text-ink-muted hover:bg-neutral-border"
                        }`}
                      >
                        {r.is_featured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleFlag(r, "is_active")}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          r.is_active
                            ? "bg-[#DDEFE2] text-[#1E5631]"
                            : "bg-[#F9E0DC] text-[#922B21]"
                        }`}
                      >
                        {r.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        aria-label={`Edit ${r.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-teal-deep hover:bg-neutral-soft mr-1"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        aria-label={`Delete ${r.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#922B21] hover:bg-[#F9E0DC]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-teal-dark/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-neutral-border bg-white p-6 sm:p-8 shadow-float">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-extrabold text-teal-deep">
                {editing ? "Edit Restaurant" : "Add Restaurant"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-ink-muted hover:bg-neutral-soft"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-2xl border border-[#EAC0B9] bg-[#F9E0DC] p-3 text-sm text-[#922B21]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name: nextName,
                        slug: editing ? prev.slug : slugify(nextName),
                      }));
                    }}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm focus:border-teal-deep focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    URL Slug *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm font-mono focus:border-teal-deep focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Cuisine Type *
                  </label>
                  <input
                    required
                    value={form.cuisine_type}
                    onChange={(e) => setForm((p) => ({ ...p, cuisine_type: e.target.value }))}
                    placeholder="Burgers & Grill"
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm focus:border-teal-deep focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Display Rating (0–5)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={form.rating_display}
                    onChange={(e) => setForm((p) => ({ ...p, rating_display: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm focus:border-teal-deep focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                  Address *
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm focus:border-teal-deep focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm focus:border-teal-deep focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-ink-muted mb-1">
                    Min ETA (m)
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={form.delivery_time_min}
                    onChange={(e) => setForm((p) => ({ ...p, delivery_time_min: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-ink-muted mb-1">
                    Max ETA (m)
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={form.delivery_time_max}
                    onChange={(e) => setForm((p) => ({ ...p, delivery_time_max: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-ink-muted mb-1">
                    Fee ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.delivery_fee}
                    onChange={(e) => setForm((p) => ({ ...p, delivery_fee: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-ink-muted mb-1">
                    Min Order ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.min_order_amount}
                    onChange={(e) => setForm((p) => ({ ...p, min_order_amount: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                  Image URL or Upload
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={form.image_url}
                    onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                    placeholder="/images/rest-hearth-burger.png or https://..."
                    className="flex-1 rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-teal-deep bg-white px-4 py-2.5 text-xs font-bold text-teal-deep hover:bg-neutral-soft whitespace-nowrap">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))}
                    className="h-4 w-4 rounded accent-orange-warm"
                  />
                  Featured on Homepage
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 rounded accent-teal-deep"
                  />
                  Active (Visible to Customers)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-border px-5 py-2.5 text-sm font-semibold text-ink hover:bg-neutral-soft"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-6 py-2.5 text-sm font-bold text-cream hover:bg-teal-soft disabled:opacity-70"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create Restaurant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-dark/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-neutral-border bg-white p-6 shadow-float">
            <h3 className="font-display text-xl font-bold text-teal-deep">
              Delete &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            <p className="mt-2 text-sm text-ink-muted">
              Deleting this restaurant will also remove its menu items. Historical orders will be
              preserved safely. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-neutral-border px-5 py-2 text-sm font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 rounded-full bg-[#922B21] px-5 py-2 text-sm font-bold text-white hover:opacity-90 disabled:opacity-70"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
