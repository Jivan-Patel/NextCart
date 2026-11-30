import { apiError } from "@/lib/api";
import { listReviews } from "@/lib/services/review.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const reviews = await listReviews(id);
    return Response.json(reviews, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}
