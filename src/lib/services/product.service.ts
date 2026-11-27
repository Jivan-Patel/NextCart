import "server-only";
import { Types } from "mongoose";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { connectToDatabase } from "@/lib/mongodb";
import { buildFacets, fallbackProducts, findFallbackProduct, getFallbackPage } from "@/lib/catalog";
import { slugify } from "@/lib/utils";
import type { ProductInput } from "@/lib/validations";
import type { ProductDTO, ProductFilters, ProductPage } from "@/types";

export type LeanProduct = {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: { label: string; sku: string }[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  badge?: string;
  featured?: boolean;
  newArrival?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

export function serializeProduct(product: LeanProduct): ProductDTO {
  return {
    id: product._id.toString(),
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    category: product.category,
    subCategory: product.subCategory,
    brand: product.brand,
    images: product.images ?? [],
    variants: product.variants ?? [],
    rating: product.rating ?? 0,
    numReviews: product.numReviews ?? 0,
    isActive: product.isActive ?? true,
    badge: product.badge,
    featured: product.featured ?? false,
    newArrival: product.newArrival ?? false,
    createdAt: (product.createdAt ?? new Date(0)).toISOString(),
    updatedAt: (product.updatedAt ?? new Date(0)).toISOString(),
  };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listProducts(filters: ProductFilters = {}): Promise<ProductPage> {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 12;

  try {
    await connectToDatabase();

    const query: Record<string, unknown> = { isActive: true };
    if (filters.ids?.length) {
      const ids = filters.ids.filter((id) => Types.ObjectId.isValid(id));
      if (!ids.length) return getFallbackPage({ ...filters, page, limit });
      query._id = { $in: ids };
    }
    if (filters.search) {
      const pattern = new RegExp(escapeRegex(filters.search), "i");
      query.$or = [
        { name: pattern },
        { description: pattern },
        { brand: pattern },
        { category: pattern },
        { subCategory: pattern },
      ];
    }
    if (filters.category) {
      query.category = new RegExp(`^${escapeRegex(filters.category)}$`, "i");
    }
    if (filters.subCategory) {
      query.subCategory = new RegExp(`^${escapeRegex(filters.subCategory)}$`, "i");
    }
    if (filters.brand) {
      query.brand = new RegExp(`^${escapeRegex(filters.brand)}$`, "i");
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {
        ...(filters.minPrice !== undefined ? { $gte: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { $lte: filters.maxPrice } : {}),
      };
    }

    const sortOptions: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      rating: { rating: -1, numReviews: -1 },
      name: { name: 1 },
    };
    const sort = sortOptions[filters.sort ?? "newest"] ?? sortOptions.newest;

    const [docs, total] = await Promise.all([
      Product.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<LeanProduct[]>(),
      Product.countDocuments(query),
    ]);

    const allProducts = await Product.find({ isActive: true }).lean<LeanProduct[]>();
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: docs.map(serializeProduct),
      total,
      page: Math.min(page, totalPages),
      totalPages,
      facets: buildFacets(allProducts.map(serializeProduct)),
    };
  } catch {
    return getFallbackPage({ ...filters, page, limit });
  }
}

export async function getProductByIdentifier(identifier: string): Promise<ProductDTO | null> {
  try {
    await connectToDatabase();
    const query = Types.ObjectId.isValid(identifier)
      ? { _id: new Types.ObjectId(identifier) }
      : { slug: identifier.toLowerCase() };
    const product = await Product.findOne(query).lean<LeanProduct | null>();
    return product ? serializeProduct(product) : null;
  } catch {
    return findFallbackProduct(identifier.toLowerCase()) ?? null;
  }
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  if (!ids.length) return [];
  const unique = [...new Set(ids)];
  const page = await listProducts({ ids: unique, limit: 48 });
  return page.items;
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  try {
    await connectToDatabase();
    const products = await Product.find({ isActive: true, featured: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<LeanProduct[]>();
    if (!products.length) {
      const fallback = fallbackProducts.filter((product) => product.featured).slice(0, limit);
      return fallback;
    }
    return products.map(serializeProduct);
  } catch {
    return fallbackProducts.filter((product) => product.featured).slice(0, limit);
  }
}

export async function getNewArrivals(limit = 8): Promise<ProductDTO[]> {
  try {
    await connectToDatabase();
    const products = await Product.find({ isActive: true, newArrival: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<LeanProduct[]>();
    if (!products.length) {
      return fallbackProducts.filter((product) => product.newArrival).slice(0, limit);
    }
    return products.map(serializeProduct);
  } catch {
    return fallbackProducts.filter((product) => product.newArrival).slice(0, limit);
  }
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  const page = await listProducts({
    category: product.category,
    limit: limit + 1,
    sort: "rating",
  });
  return page.items.filter((item) => item.id !== product.id).slice(0, limit);
}

export async function getFilterOptions(): Promise<ProductPage["facets"]> {
  try {
    await connectToDatabase();
    const products = await Product.find({ isActive: true }).lean<LeanProduct[]>();
    if (!products.length) return buildFacets(fallbackProducts);
    return buildFacets(products.map(serializeProduct));
  } catch {
    return buildFacets(fallbackProducts);
  }
}

export async function getStaticProductIds(): Promise<string[]> {
  try {
    await connectToDatabase();
    const products = await Product.find({ isActive: true })
      .select("_id")
      .limit(12)
      .lean<{ _id: Types.ObjectId }[]>();
    if (!products.length) return fallbackProducts.slice(0, 12).map((product) => product.slug);
    return products.map((product) => product._id.toString());
  } catch {
    return fallbackProducts.slice(0, 12).map((product) => product.slug);
  }
}

async function uniqueSlug(name: string) {
  const base = slugify(name) || "product";
  const existing = await Product.countDocuments({ slug: base });
  return existing === 0 ? base : `${base}-${Date.now().toString(36)}`;
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectToDatabase();
  const slug = input.slug ? slugify(input.slug) : await uniqueSlug(input.name);
  const created = await Product.create({
    ...input,
    slug,
  });
  return serializeProduct(created as unknown as LeanProduct);
}

export async function updateProduct(id: string, input: ProductInput): Promise<ProductDTO | null> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(id)) return null;
  const update: Record<string, unknown> = { ...input };
  if (input.slug) update.slug = slugify(input.slug);
  else delete update.slug;

  const updated = await Product.findOneAndUpdate(
    { _id: new Types.ObjectId(id) },
    { $set: update },
    { new: true, runValidators: true },
  ).lean<LeanProduct | null>();
  return updated ? serializeProduct(updated) : null;
}

export async function deleteProduct(id: string): Promise<{ deleted: boolean; soft: boolean }> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(id)) return { deleted: false, soft: false };

  const linkedOrders = await Order.countDocuments({ "items.product": new Types.ObjectId(id) });
  if (linkedOrders > 0) {
    const result = await Product.updateOne({ _id: new Types.ObjectId(id) }, { $set: { isActive: false } });
    return { deleted: result.modifiedCount > 0, soft: true };
  }

  const result = await Product.deleteOne({ _id: new Types.ObjectId(id) });
  return { deleted: result.deletedCount > 0, soft: false };
}
