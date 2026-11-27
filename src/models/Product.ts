import { Schema, model, models, type Model } from "mongoose";

export interface IProductVariant {
  label: string;
  sku: string;
}

export interface IProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: IProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  badge?: string;
  featured: boolean;
  newArrival: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    label: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    category: { type: String, required: true, trim: true, index: true },
    subCategory: { type: String, required: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    images: { type: [String], default: [] },
    variants: { type: [ProductVariantSchema], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
    badge: { type: String, trim: true },
    featured: { type: Boolean, default: false, index: true },
    newArrival: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export const Product: Model<IProduct> =
  (models.Product as Model<IProduct>) || model<IProduct>("Product", ProductSchema);
