import { Schema, model, models, type Model, Types } from "mongoose";

export type RevenueEntryType = "SALE" | "REFUND";

export interface IRevenueEntry {
  order: Types.ObjectId;
  type: RevenueEntryType;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true },
);

RevenueEntrySchema.index({ createdAt: -1 });

export const RevenueEntry: Model<IRevenueEntry> =
  (models.RevenueEntry as Model<IRevenueEntry>) ||
  model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);
