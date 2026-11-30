import { revalidatePath } from "next/cache";
import { apiError, queryObject, readJson, requireApiAdmin } from "@/lib/api";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productQuerySchema, productSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const parsed = productQuerySchema.safeParse(queryObject(new URL(request.url).searchParams));
    if (!parsed.success) return apiError(parsed.error);
    const { ids, ...filters } = parsed.data;
    const page = await listProducts({
      ...filters,
      ids: ids ? ids.split(",").filter(Boolean) : undefined,
    });
    return Response.json(page, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiAdmin();
    const body = await readJson(request);
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) return apiError(parsed.error);
    const product = await createProduct(parsed.data);
    revalidatePath("/products");
    revalidatePath("/");
    return Response.json(product, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
