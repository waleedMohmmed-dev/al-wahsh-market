"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, FolderTree, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/admin/categories/actions";
import { SingleImageUploader } from "@/components/admin/image-uploader";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchBar } from "@/components/shared/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugifyArabicOrEnglish } from "@/lib/storage-utils";
import type { Tables } from "@/types/supabase";

type CategoryRow = Tables<"categories"> & { productCount: number };

interface CategoriesManagerProps {
  categories: CategoryRow[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(
    null
  );
  const [deletingCategory, setDeletingCategory] = useState<CategoryRow | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState("0");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    );
  }, [categories, query]);

  const openCreate = () => {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setImageUrl("");
    setIsActive(true);
    setDisplayOrder(String(categories.length + 1));
    setDialogOpen(true);
  };

  const openEdit = (cat: CategoryRow) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugEdited(true);
    setDescription(cat.description);
    setImageUrl(cat.image_url ?? "");
    setIsActive(cat.is_active);
    setDisplayOrder(String(cat.display_order));
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (name.trim().length < 2) {
      toast.error("اسم القسم يجب أن لا يقل عن حرفين");
      return;
    }
    if (slug.trim().length < 2) {
      toast.error("المعرف (Slug) مطلوب");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        isActive,
        displayOrder: Number(displayOrder) || 0,
      };

      const res = editingCategory
        ? await updateCategoryAction(editingCategory.id, payload)
        : await createCategoryAction(payload);

      if (!res.success) {
        toast.error(res.error ?? "تعذر حفظ القسم");
        return;
      }

      toast.success(
        editingCategory ? "تم تحديث القسم بنجاح" : "تم إضافة القسم بنجاح"
      );
      setDialogOpen(false);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await deleteCategoryAction(deletingCategory.id);
      if (!res.success) {
        toast.error(res.error ?? "تعذر حذف القسم");
        return;
      }
      toast.success(`تم حذف قسم "${deletingCategory.name}" بنجاح`);
      setDeletingCategory(null);
      router.refresh();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-purple sm:text-3xl">
            إدارة الأقسام
          </h1>
          <p className="mt-1 text-sm text-brand-text-secondary">
            إضافة وتعديل وحذف الأقسام وترتيب عرضها.
          </p>
        </div>

        <Button onClick={openCreate} className="gap-2">
          <Plus className="size-4" aria-hidden="true" />
          <span>إضافة قسم جديد</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-xs">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="ابحث باسم القسم أو المعرف..."
          className="max-w-md"
        />
      </div>

      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="لا توجد أقسام مطابقة"
          description="أضف قسماً جديداً أو غيّر عبارة البحث."
          actionLabel="إضافة قسم جديد"
          onAction={openCreate}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-right text-sm">
              <thead className="border-b border-brand-border bg-brand-muted-bg/60 text-xs font-bold text-brand-purple">
                <tr>
                  <th className="px-4 py-3.5">القسم</th>
                  <th className="px-4 py-3.5">المعرف (Slug)</th>
                  <th className="px-4 py-3.5">المنتجات</th>
                  <th className="px-4 py-3.5">الترتيب</th>
                  <th className="px-4 py-3.5">الحالة</th>
                  <th className="px-4 py-3.5">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredCategories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="transition-colors hover:bg-brand-bg/70"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {cat.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cat.image_url}
                            alt={cat.name}
                            className="size-11 shrink-0 rounded-xl border border-brand-border bg-white object-contain p-1"
                          />
                        ) : (
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-muted-bg text-brand-purple">
                            <FolderTree className="size-5" aria-hidden="true" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-brand-text">{cat.name}</p>
                          {cat.description ? (
                            <p className="line-clamp-1 max-w-xs text-xs text-brand-text-secondary">
                              {cat.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td dir="ltr" className="px-4 py-3 text-right text-xs text-brand-text-secondary">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3 font-bold text-brand-purple">
                      {cat.productCount}
                    </td>
                    <td className="px-4 py-3 font-semibold text-brand-text">
                      {cat.display_order}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.is_active ? "success" : "outline"}>
                        {cat.is_active ? "نشط" : "مخفي"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(cat)}
                          className="gap-1"
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                          <span>تعديل</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeletingCategory(cat)}
                          aria-label={`حذف ${cat.name}`}
                          className="text-destructive hover:bg-red-50 hover:text-destructive"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dialogOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingCategory ? "تعديل قسم" : "إضافة قسم جديد"}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="text-xl font-extrabold text-brand-purple">
                {editingCategory ? "تعديل القسم" : "إضافة قسم جديد"}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setDialogOpen(false)}
                disabled={isSubmitting}
                aria-label="إغلاق"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cat-name">اسم القسم *</Label>
                  <Input
                    id="cat-name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!slugEdited) {
                        setSlug(slugifyArabicOrEnglish(e.target.value));
                      }
                    }}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cat-slug">المعرف (Slug) *</Label>
                  <Input
                    id="cat-slug"
                    dir="ltr"
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(e.target.value);
                    }}
                    className="text-right"
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cat-order">ترتيب العرض</Label>
                  <Input
                    id="cat-order"
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="size-4 accent-brand-orange"
                    />
                    <span>قسم نشط</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cat-desc">الوصف</Label>
                <Textarea
                  id="cat-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <SingleImageUploader
                label="صورة القسم (اختياري)"
                value={imageUrl}
                onChange={setImageUrl}
                folder="categories"
                disabled={isSubmitting}
              />

              <div className="flex justify-end gap-3 border-t border-brand-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden="true" />
                      <span>{editingCategory ? "حفظ التعديلات" : "إضافة القسم"}</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deletingCategory ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد حذف القسم"
        >
          <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-brand-purple">
              تأكيد حذف القسم
            </h3>
            {deletingCategory.productCount > 0 ? (
              <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
                لا يمكن حذف قسم &quot;{deletingCategory.name}&quot; لأنه يحتوي
                على {deletingCategory.productCount} منتج مرتبط به.
              </p>
            ) : (
              <p className="mt-2 text-sm text-brand-text-secondary">
                هل أنت متأكد من حذف قسم{" "}
                <span className="font-bold text-brand-text">
                  &quot;{deletingCategory.name}&quot;
                </span>
                ؟
              </p>
            )}
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeletingCategory(null)}
              >
                إغلاق
              </Button>
              {deletingCategory.productCount === 0 ? (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="gap-2"
                >
                  {isDeleting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>جاري الحذف...</span>
                    </>
                  ) : (
                    <span>نعم، حذف القسم</span>
                  )}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
