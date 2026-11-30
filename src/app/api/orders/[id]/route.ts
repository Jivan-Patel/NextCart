import { apiError, requireApiUser } from "@/lib/api";
import { OrderError, getOrderByIdentifier } from "@/lib/services/order.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;
    const order =
      user.role === "ADMIN"
        ? await getOrderByIdentifier(id, undefined, "ADMIN")
        : await getOrderByIdentifier(id, user.id, "USER");
    return Response.json(order, { status: 200 });
  } catch (error) {
    if (error instanceof OrderError && error.code === 404) {
      return Response.json({ success: false, message: "Order not found." }, { status: 404 });
    }
    return apiError(error);
  }
}
