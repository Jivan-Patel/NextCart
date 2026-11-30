import { ZodError } from "zod";
import type { ActionResult } from "@/types";

export function failure<T = undefined>(
  message: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<T> {
  return { success: false, message, fieldErrors };
}

export function success<T>(message: string, data?: T): ActionResult<T> {
  return { success: true, message, data };
}

export function validationFailure(error: unknown): ActionResult<never> {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.map(String).join(".") || "form";
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return failure("Please correct the highlighted fields.", fieldErrors);
  }
  return failure("We could not complete that request. Please try again.");
}

export function safeFieldErrors(fieldErrors?: Record<string, string[]>) {
  return fieldErrors ?? {};
}
