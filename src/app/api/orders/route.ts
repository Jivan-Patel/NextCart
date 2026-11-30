import { apiError, queryObject, requireApiUser } from "@/lib/api";
import { listAllOrders, listUserOrders } from "@/lib/services/order.service";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const params = queryObject(new URL(request.url).searchParams);
    if (user.role === "ADMIN") {
      const orders = await listAllOrders({
        status: params.status,
        search: params.search,
        page: Number(params.page ?? 1),
        limit: Number(params.limit ?? 12),
      });
      return Response.json(orders, { status: 200 });
    }
    const orders = await listUserOrders(user.id, params.status ?? "ALL");
    return Response.json(orders, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}
