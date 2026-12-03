"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Info,
  Layers3,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import { createProductAction, updateProductAction } from "@/actions/product.actions";
import { buttonStyles } from "@/components/ui/button";
import { productFormSchema, type ProductFormInput } from "@/lib/validations";
import type { ProductDTO } from "@/types";

const baseResolver = zodResolver(productFormSchema) as unknown as Resolver<ProductFormInput>;

const resolveProductForm: Resolver<ProductFormInput> = async (values, context, options) =>
  baseResolver(
    {
      ...values,
      slug: values.slug?.trim() ? values.slug.trim() : undefined,
      badge: values.badge?.trim() ? values.badge.trim() : undefined,
    },
    context,
    options,
  );

const emptyValues: ProductFormInput = {
  name: "",
  slug: "",
  description: "",
  price: 0,
  stock: 0,
  category: "",
  subCategory: "",
  brand: "",
  images: "",
  variants: "",
  rating: 0,
  numReviews: 0,
  isActive: true,
  badge: "",
  featured: false,
  newArrival: false,
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="field-error">
      <Info size={12} />
      {message}
    </p>
  );
}

export function ProductForm({ product, productId }: { product?: ProductDTO; productId?: string }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: resolveProductForm,
    defaultValues: product
      ? {
          ...emptyValues,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          stock: product.stock,
          category: product.category,
          subCategory: product.subCategory,
          brand: product.brand,
          images: product.images.join("\n"),
          variants: product.variants.map((variant) => `${variant.label}|${variant.sku}`).join("\n"),
          rating: product.rating,
          numReviews: product.numReviews,
          isActive: product.isActive,
          badge: product.badge ?? "",
          featured: product.featured,
          newArrival: product.newArrival,
        }
      : emptyValues,
  });

  const onSubmit = handleSubmit(async (values) => {
    setFeedback(null);
    const result = productId
      ? await updateProductAction.bind(null, productId)(values)
      : await createProductAction(values);

    if (!result.success) {
      setFeedback({ tone: "error", message: result.message });
      if (result.fieldErrors) {
        Object.entries(result.fieldErrors).forEach(([field, messages]) => {
          if (messages[0]) {
            setError(field as keyof ProductFormInput, { type: "server", message: messages[0] });
          }
        });
      }
      return;
    }

    setFeedback({ tone: "success", message: result.message });
    router.refresh();
    router.push("/admin/products");
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
            feedback.tone === "error"
              ? "tone-danger"
              : "tone-success"
          }`}
        >
          <Check size={15} />
          {feedback.message}
        </div>
      )}

      <section className="animate-fade-up border-b border-line pb-7">
        <div className="flex items-center gap-2 border-b border-line pb-4">
          <span className="tone-brand grid h-8 w-8 place-items-center rounded-xl">
            <SlidersHorizontal size={16} />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Core details</h2>
            <p className="text-xs text-muted">How this product appears across the catalog.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="product-name" className="field-label">Product name *</label>
            <input
              id="product-name"
              {...register("name")}
              className="field-base"
              placeholder="Everyday canvas backpack"
              aria-invalid={errors.name ? "true" : undefined}
              aria-describedby={errors.name ? "product-name-error" : undefined}
            />
            <FieldError id="product-name-error" message={errors.name?.message} />
          </div>

          <div>
            <label htmlFor="product-slug" className="field-label">Slug</label>
            <input
              id="product-slug"
              {...register("slug")}
              className="field-base"
              placeholder="everyday-canvas-backpack"
              aria-invalid={errors.slug ? "true" : undefined}
              aria-describedby={errors.slug ? "product-slug-error" : undefined}
            />
            <FieldError id="product-slug-error" message={errors.slug?.message} />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="product-description" className="field-label">Description *</label>
            <textarea
              id="product-description"
              rows={4}
              {...register("description")}
              className="field-base resize-y"
              placeholder="Describe the product, materials, and key use cases."
              aria-invalid={errors.description ? "true" : undefined}
              aria-describedby={errors.description ? "product-description-error" : undefined}
            />
            <FieldError id="product-description-error" message={errors.description?.message} />
          </div>

          <div>
            <label htmlFor="product-price" className="field-label">Price (INR) *</label>
            <input
              id="product-price"
              type="number"
              min="0"
              step="1"
              {...register("price", { valueAsNumber: true })}
              className="field-base"
              aria-invalid={errors.price ? "true" : undefined}
              aria-describedby={errors.price ? "product-price-error" : undefined}
            />
            <FieldError id="product-price-error" message={errors.price?.message} />
          </div>

          <div>
            <label htmlFor="product-stock" className="field-label">Stock *</label>
            <input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              {...register("stock", { valueAsNumber: true })}
              className="field-base"
              aria-invalid={errors.stock ? "true" : undefined}
              aria-describedby={errors.stock ? "product-stock-error" : undefined}
            />
            <FieldError id="product-stock-error" message={errors.stock?.message} />
          </div>

          <div>
            <label htmlFor="product-category" className="field-label">Category *</label>
            <input
              id="product-category"
              {...register("category")}
              className="field-base"
              placeholder="Bags"
              aria-invalid={errors.category ? "true" : undefined}
              aria-describedby={errors.category ? "product-category-error" : undefined}
            />
            <FieldError id="product-category-error" message={errors.category?.message} />
          </div>

          <div>
            <label htmlFor="product-subcategory" className="field-label">Subcategory *</label>
            <input
              id="product-subcategory"
              {...register("subCategory")}
              className="field-base"
              placeholder="Backpacks"
              aria-invalid={errors.subCategory ? "true" : undefined}
              aria-describedby={errors.subCategory ? "product-subcategory-error" : undefined}
            />
            <FieldError id="product-subcategory-error" message={errors.subCategory?.message} />
          </div>

          <div>
            <label htmlFor="product-brand" className="field-label">Brand *</label>
            <input
              id="product-brand"
              {...register("brand")}
              className="field-base"
              placeholder="NextCart"
              aria-invalid={errors.brand ? "true" : undefined}
              aria-describedby={errors.brand ? "product-brand-error" : undefined}
            />
            <FieldError id="product-brand-error" message={errors.brand?.message} />
          </div>

          <div>
            <label htmlFor="product-badge" className="field-label">Badge</label>
            <input
              id="product-badge"
              {...register("badge")}
              className="field-base"
              placeholder="Bestseller"
              aria-invalid={errors.badge ? "true" : undefined}
              aria-describedby={errors.badge ? "product-badge-error" : undefined}
            />
            <FieldError id="product-badge-error" message={errors.badge?.message} />
          </div>
        </div>
      </section>

      <section className="animate-fade-up border-b border-line pb-7">
        <div className="flex items-center gap-2 border-b border-line pb-4">
          <span className="tone-brand grid h-8 w-8 place-items-center rounded-xl">
            <ImageIcon size={16} />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Media &amp; variants</h2>
            <p className="text-xs text-muted">One URL per line for images; one variant per line as Label|SKU.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="product-images" className="field-label">Image URLs *</label>
            <textarea
              id="product-images"
              rows={5}
              {...register("images")}
              className="field-base font-mono text-xs"
              placeholder={"https://images.unsplash.com/photo-1\nhttps://images.unsplash.com/photo-2"}
              aria-invalid={errors.images ? "true" : undefined}
              aria-describedby={errors.images ? "product-images-error" : "product-images-hint"}
            />
            <p id="product-images-hint" className="mt-1.5 text-xs text-muted">Separate entries with newlines or commas.</p>
            <FieldError id="product-images-error" message={errors.images?.message} />
          </div>

          <div>
            <label htmlFor="product-variants" className="field-label">Variants *</label>
            <textarea
              id="product-variants"
              rows={5}
              {...register("variants")}
              className="field-base font-mono text-xs"
              placeholder={"Tan|BG-TAN\nBlack|BG-BLK"}
              aria-invalid={errors.variants ? "true" : undefined}
              aria-describedby={errors.variants ? "product-variants-error" : "product-variants-hint"}
            />
            <p id="product-variants-hint" className="mt-1.5 text-xs text-muted">Example: Tan|BG-TAN. SKU defaults to the label if omitted.</p>
            <FieldError id="product-variants-error" message={errors.variants?.message} />
          </div>
        </div>
      </section>

      <section className="animate-fade-up border-b border-line pb-7">
        <div className="flex items-center gap-2 border-b border-line pb-4">
          <span className="tone-brand grid h-8 w-8 place-items-center rounded-xl">
            <Layers3 size={16} />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Visibility</h2>
            <p className="text-xs text-muted">Control where this product appears.</p>
          </div>
        </div>

        <input type="hidden" {...register("rating", { valueAsNumber: true })} />
        <input type="hidden" {...register("numReviews", { valueAsNumber: true })} />

        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" {...register("isActive")} className="h-4 w-4 accent-brand" />
            Active on storefront
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" {...register("featured")} className="h-4 w-4 accent-brand" />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" {...register("newArrival")} className="h-4 w-4 accent-brand" />
            New arrival
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <Link href="/admin/products" className={buttonStyles("outline", "md")}>
          <ArrowLeft size={15} />
          Cancel
        </Link>
        <button type="submit" disabled={isSubmitting} className={buttonStyles("primary", "md")}>
          {isSubmitting ? <Save size={15} className="animate-pulse" /> : <Save size={15} />}
          {isSubmitting ? "Saving..." : productId ? "Save changes" : "Create product"}
        </button>
      </div>
    </form>
  );
}
