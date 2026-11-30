import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { apiError, readJson, requireApiAdmin } from "@/lib/api";
import {
  deleteProduct,
  getProductByIdentifier,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const product = await getProductByIdentifier(id);
    if (!product) return Response.json({ success: false, message: "Product not found." }, { status: 404 });
    return Response.json(product, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request, context: Context) {
  try {
    await requireApiAdmin();
    const { id } = await context.params;
    const body = await readJson(request);
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) return apiError(parsed.error);
    const product = await updateProduct(id, parsed.data);
    if (!product) return Response.json({ success: false, message: "Product not found." }, { status: 404 });
    revalidatePath("/products");
    revalidatePath(`/products/${product.id}`);
    return Response.json(product, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    await requireApiAdmin();
    const { id } = await context.params;
    const existing = await getProductByIdentifier(id);
    if (!existing) return Response.json({ success: false, message: "Product not found." }, { status: 404 });
    const body = await readJson(request);
    const parsed = productSchema.safeParse({ ...existing, ...(body as object) });
    if (!parsed.success) return apiError(parsed.error);
    const product = await updateProduct(id, parsed.data);
    revalidatePath("/products");
    if (product) revalidatePath(`/products/${product.id}`);
    return Response.json(product, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    await requireApiAdmin();
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, message: "Product not found." }, { status: 404 });
    }
    const result = await deleteProduct(id);
    if (!result.deleted) return Response.json({ success: false, message: "Product not found." }, { status: 404 });
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    return new Response(null, { status: 204 });
  } catch (error) {
    return apiError(error);
  }
}
