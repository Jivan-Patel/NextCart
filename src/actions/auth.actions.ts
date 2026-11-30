"use server";

import bcrypt from "bcryptjs";
import { User } from "@/models/User";
import { connectToDatabase } from "@/lib/mongodb";
import { registerSchema } from "@/lib/validations";
import { failure, success, validationFailure } from "@/actions/action-result";
import type { ActionResult } from "@/types";

export async function registerAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return validationFailure(parsed.error);

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) return failure("An account with this email already exists.", { email: ["Email already registered."] });

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    await User.create({
      name: parsed.data.name,
      email,
      password: passwordHash,
      role: "USER",
    });
    return success("Account created. You can sign in now.");
  } catch {
    return failure("Registration is temporarily unavailable. Please try again.");
  }
}
