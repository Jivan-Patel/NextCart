import { apiError, readJson, requireApiUser } from "@/lib/api";
import { getCart, mergeCart } from "@/lib/services/cart.service";
import { cartSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireApiUser();
    const cart = await getCart(user.id);
    return Response.json(cart, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireApiUser();
    const body = await readJson(request);
    const parsed = cartSchema.safeParse(body);
    if (!parsed.success) return apiError(parsed.error);
    const items = parsed.data.items.map((item) => ({ ...item, slug: item.slug ?? "", stock: item.stock ?? 0 }));
    const cart = await mergeCart(user.id, items);
    return Response.json(cart, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}
