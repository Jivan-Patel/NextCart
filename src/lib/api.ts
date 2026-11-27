import { ZodError } from "zod";
import { getAuthUser, type AuthUser } from "@/lib/auth-helpers";

export class ApiError extends Error {
  code: number;

  constructor(message: string, code = 400) {
    super(message);
    this.code = code;
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError("Malformed JSON body.", 400);
  }
}

export async function requireApiUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) throw new ApiError("Authentication required.", 401);
  return user;
}

export async function requireApiAdmin(): Promise<AuthUser> {
  const user = await requireApiUser();
  if (user.role !== "ADMIN") throw new ApiError("Administrator access required.", 403);
  return user;
}

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.map(String).join(".") || "body";
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return Response.json(
      { success: false, message: "Validation failed.", fieldErrors },
      { status: 400 },
    );
  }
  if (error instanceof ApiError) {
    return Response.json({ success: false, message: error.message }, { status: error.code });
  }
  if (error && typeof error === "object" && "code" in error && typeof error.code === "number") {
    const code = error.code;
    const message = "message" in error && typeof error.message === "string" ? error.message : "Request failed.";
    return Response.json({ success: false, message }, { status: code });
  }
  return Response.json({ success: false, message: "Internal server error." }, { status: 500 });
}

export function queryObject(searchParams: URLSearchParams) {
  return Object.fromEntries(searchParams.entries());
}
