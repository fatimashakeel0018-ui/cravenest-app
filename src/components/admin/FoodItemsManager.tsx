"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Loader2,
  Upload,
  AlertCircle,
  CheckCircle2,
  Flame,
  Leaf,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { FoodCategory, FoodItem, Restaurant } from "@/lib/types";
import { foodItemSchema } from "@/lib/validators";
import { formatCurrency, getSafeImageUrl } from "@/lib/format";

interface FoodItemsManagerProps {
  initialItems: FoodItem[];
  restaurants: Pick<Restaurant, "id" | "name">[];
  categories: FoodCategory[];
}

interface FormState {
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: string;
  image_url: string;
  is_vegetarian: boolean;
  is_popular: boolean;
  is_available: boolean;
}

export function FoodItemsManager({
  initialItems,
  restaurants,
  categories,
}: FoodItemsManagerProps) {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<FoodItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [filterRest, setFilterRest] = useState("");
  const [filterCat, setFilterCat] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FoodItem | null>(null);
  const [form, setForm] = useState<FormState>({
    restaurant_id: restaurants[0]?.id ?? "",
    category_id: categories[0]?.id ?? "",
    name: "",
    description: "",
    price: "",
    image_url: "",
    is_vegetarian: false,
    is_popular: false,
    is_available: true,
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FoodItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const restNameMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r.name])),
    [restaurants]
  );
  const catNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterRest && item.restaurant_id !== filterRest) return false;
      if (filterCat && item.category_id !== filterCat) return false;
      if (q && !item.name.toLowerCase().includes(q) && !(item.description ?? "").toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, search, filterRest, filterCat]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      restaurant_id: filterRest || restaurants[0]?.id || "",
      category_id: filterCat || categories[0]?.id || "",
      name: "",
      description: "",
      price: "",
      image_url: "",
      is_vegetarian: false,
      is_popular: false,
      is_available: true,
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: FoodItem) => {
    setEditing(item);
    setForm({
      restaurant_id: item.restaurant_id,
      category_id: item.category_id ?? "",
      name: item.name,
      description: item.description ?? "",
      price: String(item.price),
      image_url: item.image_url ?? "",
      is_vegetarian: item.is_vegetarian,
      is_popular: item.is_popular,
      is_available: item.is_available,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    setUploading(true);
    setError(null);
    const ext = file.name.split(".").pop() || "png";
    const filePath = `dishes/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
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

    const parsed = foodItemSchema.safeParse({
      ...form,
      category_id: form.category_id || null,
    });

    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      setError(firstErr || "Please review the food item fields.");
      return;
    }

    setSaving(true);
    const payload = {
      ...parsed.data,
      description: parsed.data.description || null,
      image_url: parsed.data.image_url || null,
      category_id: parsed.data.category_id || null,
    };

    if (editing) {
      const { data, error: err } = await supabase
        .from("food_items")
        .update(payload)
        .eq("id", editing.id)
        .select("*")
        .single();
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      setItems((prev) => prev.map((i) => (i.id === editing.id ? (data as FoodItem) : i)));
      showToast(`Updated "${data.name}".`);
    } else {
      const { data, error: err } = await supabase
        .from("food_items")
        .insert(payload)
        .select("*")
        .single();
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      setItems((prev) => [data as FoodItem, ...prev]);
      showToast(`Added "${data.name}".`);
    }

    setSaving(false);
    setModalOpen(false);
  };

  const toggleAvailable = async (item: FoodItem) => {
    if (!supabase) return;
    const nextVal = !item.is_available;
    const { error: err } = await supabase
      .from("food_items")
      .update({ is_available: nextVal })
      .eq("id", item.id);
    if (err) {
      showToast(`Update failed: ${err.message}`);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_available: nextVal } : i))
    );
  };

  const confirmDelete = async () => {
    if (!supabase || !deleteTarget) return;
    setDeleting(true);
    const { error: err } = await supabase
      .from("food_items")
      .delete()
      .eq("id", deleteTarget.id);
    if (err) {
      showToast(`Delete failed: ${err.message}`);
      setDeleting(false);
      setDeleteTarget(null);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    showToast(`Deleted "${deleteTarget.name}".`);
    setDeleting(false);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-deep">Menu</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-teal-deep">
            Food Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={restaurants.length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-5 py-3 text-sm font-bold text-cream hover:bg-teal-soft disabled:opacity-50"
        >
          <Plus className="h-4 w-4 text-orange-warm" />
          Add Food Item
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B5DCBF] bg-[#DDEFE2] px-4 py-3 text-sm font-semibold text-[#1E5631]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes..."
            className="w-full rounded-full border border-neutral-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-teal-deep focus:outline-none"
          />
        </div>
        <select
          value={filterRest}
          onChange={(e) => setFilterRest(e.target.value)}
          aria-label="Filter by restaurant"
          className="rounded-full border border-neutral-border bg-white px-4 py-2.5 text-sm font-semibold text-teal-deep"
        >
          <option value="">All Restaurants</option>
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          aria-label="Filter by category"
          className="rounded-full border border-neutral-border bg-white px-4 py-2.5 text-sm font-semibold text-teal-deep"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-neutral-border bg-white shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-soft/60 text-xs font-bold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Dish</th>
                <th className="px-5 py-3.5">Restaurant</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Availability</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                    No food items match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-cream/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getSafeImageUrl(item.image_url)}
                          alt={item.name}
                          className="h-12 w-12 rounded-xl object-cover bg-neutral-soft shrink-0"
                        />
                        <div>
                          <p className="font-display font-bold text-teal-deep">{item.name}</p>
                          <div className="flex gap-1.5 mt-0.5">
                            {item.is_popular && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-deep">
                                <Flame className="h-3 w-3" /> Popular
                              </span>
                            )}
                            {item.is_vegetarian && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1E5631]">
                                <Leaf className="h-3 w-3" /> Veg
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-ink">
                      {restNameMap.get(item.restaurant_id) ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {(item.category_id && catNameMap.get(item.category_id)) || "Uncategorized"}
                    </td>
                    <td className="px-5 py-4 font-display font-extrabold text-teal-deep tabular-nums">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleAvailable(item)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          item.is_available
                            ? "bg-[#DDEFE2] text-[#1E5631]"
                            : "bg-[#F9E0DC] text-[#922B21]"
                        }`}
                      >
                        {item.is_available ? "Available" : "Sold Out"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-teal-deep hover:bg-neutral-soft mr-1"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.name}`}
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
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-neutral-border bg-white p-6 sm:p-8 shadow-float">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-extrabold text-teal-deep">
                {editing ? "Edit Food Item" : "Add Food Item"}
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
                    Restaurant *
                  </label>
                  <select
                    required
                    value={form.restaurant_id}
                    onChange={(e) => setForm((p) => ({ ...p, restaurant_id: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Category
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Dish Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Classic Double Smash"
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                    Price ($) *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="11.99"
                    className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-ink-muted mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-neutral-border bg-cream/40 px-3.5 py-2.5 text-sm"
                />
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
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-teal-deep bg-white px-4 py-2.5 text-xs font-bold text-teal-deep hover:bg-neutral-soft">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) => setForm((p) => ({ ...p, is_available: e.target.checked }))}
                    className="h-4 w-4 accent-teal-deep"
                  />
                  Available
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_popular}
                    onChange={(e) => setForm((p) => ({ ...p, is_popular: e.target.checked }))}
                    className="h-4 w-4 accent-orange-warm"
                  />
                  Popular Dish
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_vegetarian}
                    onChange={(e) => setForm((p) => ({ ...p, is_vegetarian: e.target.checked }))}
                    className="h-4 w-4 accent-[#1E5631]"
                  />
                  Vegetarian
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-border px-5 py-2.5 text-sm font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-6 py-2.5 text-sm font-bold text-cream hover:bg-teal-soft disabled:opacity-70"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-dark/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-neutral-border bg-white p-6 shadow-float">
            <h3 className="font-display text-xl font-bold text-teal-deep">
              Delete &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            <p className="mt-2 text-sm text-ink-muted">
              This dish will be removed from the restaurant menu. Past order records remain intact.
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
                className="inline-flex items-center gap-2 rounded-full bg-[#922B21] px-5 py-2 text-sm font-bold text-white disabled:opacity-70"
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
