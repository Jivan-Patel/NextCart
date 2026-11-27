import { Schema, model, models, type Model } from "mongoose";
import type { Role } from "@/types";

export interface IUser {
  name: string;
  email: string;
  password?: string;
  image?: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image: { type: String },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER", index: true },
  },
  { timestamps: true },
);

export const User: Model<IUser> = (models.User as Model<IUser>) || model<IUser>("User", UserSchema);
