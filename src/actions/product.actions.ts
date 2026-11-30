"use server";

import { revalidatePath } from "next/cache";
import { getAuthUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productFormSchema, type ProductFormInput } from "@/lib/validations";
import { failure, success, validationFailure } from "@/actions/action-result";
import { parseStringList } from "@/lib/utils";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateCatalog(id?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  if (id) revalidatePath(`/products/${id}`);
}

function normalize(input: ProductFormInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description,
    price: input.price,
    stock: input.stock,
    category: input.category,
    subCategory: input.subCategory,
    brand: input.brand,
    images: parseStringList(input.images),
    variants: parseStringList(input.variants).map((line) => {
      const [label, sku] = line.split("|").map((part) => part.trim());
      return { label, sku: sku || label.toUpperCase().replace(/\s+/g, "-") };
    }),
    rating: input.rating,
    numReviews: input.numReviews,
    isActive: input.isActive,
    badge: input.badge,
    featured: input.featured,
    newArrival: input.newArrival,
  };
}

async function assertAdmin() {
  const user = await getAuthUser();
  return user?.role === "ADMIN" ? user : null;
}

export async function createProductAction(input: ProductFormInput): Promise<ActionResult<ProductDTO>> {
  if (!(await assertAdmin())) return failure("You are not allowed to manage products.", undefined);

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const product = await createProduct(normalize(parsed.data));
    revalidateCatalog(product.id);
    return success("Product created successfully.", product);
  } catch {
    return failure("The product could not be created. Please check the details and try again.");
  }
}

export async function updateProductAction(
  id: string,
  input: ProductFormInput,
): Promise<ActionResult<ProductDTO>> {
  if (!(await assertAdmin())) return failure("You are not allowed to manage products.");
  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const product = await updateProduct(id, normalize(parsed.data));
    if (!product) return failure("Product not found.");
    revalidateCatalog(product.id);
    return success("Product updated successfully.", product);
  } catch {
    return failure("The product could not be updated.");
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  if (!(await assertAdmin())) return failure("You are not allowed to manage products.");

  try {
    const result = await deleteProduct(id);
    if (!result.deleted) return failure("Product not found.");
    revalidateCatalog(id);
    return success(result.soft ? "Product deactivated because it appears in existing orders." : "Product deleted.");
  } catch {
    return failure("The product could not be deleted.");
  }
}
