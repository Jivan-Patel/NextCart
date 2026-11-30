import { apiError, requireApiAdmin } from "@/lib/api";
import { getDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireApiAdmin();
    const stats = await getDashboardStats();
    return Response.json(stats, { status: 200 });
  } catch (error) {
    return apiError(error);
  }
}
