"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Edit,
  Loader2,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { deleteProductAction } from "@/app/admin/products/actions";
import { ProductFormDialog } from "@/components/admin/product-form-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchBar } from "@/components/shared/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Tables } from "@/types/supabase";

type ProductRow = Tables<"products">;
type CategoryOption = Pick<Tables<"categories">, "id" | "name">;

interface ProductsManagerProps {
  products: ProductRow[];
  categories: CategoryOption[];
}

const PAGE_SIZE = 10;

export function ProductsManager({
  products,
  categories,
}: ProductsManagerProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRow | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ProductRow | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category_id !== categoryFilter) {
        return false;
      }
      if (statusFilter === "active" && !p.is_active) return false;
      if (statusFilter === "inactive" && p.is_active) return false;
      if (statusFilter === "available" && !p.is_available) return false;
      if (statusFilter === "unavailable" && p.is_available) return false;

      if (q.length > 0) {
        return (
          p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, query, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (product: ProductRow) => {
    setEditingProduct(product);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      const result = await deleteProductAction(deletingProduct.id);
      if (!result.success) {
        toast.error(result.error ?? "تعذر حذف المنتج");
        return;
      }
      toast.success(`تم حذف "${deletingProduct.name}" بنجاح`);
      setDeletingProduct(null);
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
            إدارة المنتجات
          </h1>
          <p className="mt-1 text-sm text-brand-text-secondary">
            إضافة وتعديل وحذف المنتجات وإدارة الصور والأسعار.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="size-4" aria-hidden="true" />
          <span>إضافة منتج جديد</span>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchBar
              value={query}
              onChange={(val) => {
                setQuery(val);
                setPage(1);
              }}
              placeholder="ابحث باسم المنتج أو المعرف..."
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="تصفية حسب القسم"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-brand-text focus:border-brand-purple focus:outline-none"
            >
              <option value="all">كل الأقسام</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="تصفية حسب الحالة"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-brand-text focus:border-brand-purple focus:outline-none"
            >
              <option value="all">كل الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
              <option value="available">متوفر</option>
              <option value="unavailable">غير متوفر</option>
            </select>
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="لا توجد منتجات مطابقة"
          description="أضف منتجاً جديداً أو قم بتغيير معايير البحث والتصفية."
          actionLabel="إضافة منتج جديد"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-right text-sm">
              <thead className="border-b border-brand-border bg-brand-muted-bg/60 text-xs font-bold text-brand-purple">
                <tr>
                  <th className="px-4 py-3.5">المنتج</th>
                  <th className="px-4 py-3.5">القسم</th>
                  <th className="px-4 py-3.5">السعر</th>
                  <th className="px-4 py-3.5">الحالة</th>
                  <th className="px-4 py-3.5">التصنيفات</th>
                  <th className="px-4 py-3.5">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {paginatedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-brand-bg/70"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="size-12 shrink-0 rounded-xl border border-brand-border bg-white object-contain p-1"
                        />
                        <div>
                          <p className="font-bold text-brand-text">
                            {product.name}
                          </p>
                          <p
                            dir="ltr"
                            className="text-right text-xs text-brand-text-secondary"
                          >
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brand-text-secondary">
                      {categoryNameMap.get(product.category_id) ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-extrabold text-brand-orange">
                        {formatPrice(Number(product.price))}
                      </span>
                      {product.old_price ? (
                        <span className="mr-2 text-xs text-brand-text-secondary line-through">
                          {formatPrice(Number(product.old_price))}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant={product.is_active ? "success" : "outline"}
                        >
                          {product.is_active ? "نشط" : "مخفي"}
                        </Badge>
                        <Badge
                          variant={
                            product.is_available ? "soft-purple" : "outline"
                          }
                        >
                          {product.is_available ? "متوفر" : "غير متوفر"}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {product.is_featured ? (
                          <Badge variant="soft-purple">مميز</Badge>
                        ) : null}
                        {product.is_best_seller ? (
                          <Badge variant="secondary">الأكثر طلباً</Badge>
                        ) : null}
                        {product.is_on_sale ? (
                          <Badge variant="default">خصم</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(product)}
                          aria-label={`تعديل ${product.name}`}
                          className="gap-1"
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                          <span>تعديل</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`حذف ${product.name}`}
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

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-brand-border px-4 py-3 text-sm">
              <span className="text-brand-text-secondary">
                صفحة {safePage} من {totalPages} ({filteredProducts.length} منتج)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                  <span>السابق</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <span>التالي</span>
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {dialogOpen ? (
        <ProductFormDialog
          key={editingProduct?.id ?? "new-product"}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSuccess={() => {
            setDialogOpen(false);
            router.refresh();
          }}
          categories={categories}
          initialProduct={editingProduct}
        />
      ) : null}

      {deletingProduct ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد حذف المنتج"
        >
          <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-brand-purple">
              تأكيد حذف المنتج
            </h3>
            <p className="mt-2 text-sm text-brand-text-secondary">
              هل أنت متأكد من حذف المنتج{" "}
              <span className="font-bold text-brand-text">
                &quot;{deletingProduct.name}&quot;
              </span>
              ؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
              >
                إلغاء
              </Button>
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
                  <span>نعم، حذف المنتج</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
