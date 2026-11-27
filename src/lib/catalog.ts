import rawProducts from "../../data/product.json";
import { slugify } from "@/lib/utils";
import type { ProductDTO, ProductPage } from "@/types";

const fixedDates = [
  "2026-01-08T09:00:00.000Z",
  "2026-01-11T09:00:00.000Z",
  "2026-01-14T09:00:00.000Z",
  "2026-01-19T09:00:00.000Z",
  "2026-01-24T09:00:00.000Z",
  "2026-02-02T09:00:00.000Z",
];

export const fallbackProducts: ProductDTO[] = rawProducts.map((product, index) => ({
  id: `demo-${slugify(product.name)}`,
  slug: product.slug,
  name: product.name,
  description: product.description,
  price: product.price,
  stock: product.stock,
  category: product.category,
  subCategory: product.subCategory,
  brand: product.brand,
  images: product.images,
  variants: product.variants,
  rating: product.rating,
  numReviews: product.numReviews,
  isActive: product.isActive,
  badge: product.badge,
  featured: product.featured,
  newArrival: product.newArrival,
  createdAt: fixedDates[index % fixedDates.length],
  updatedAt: fixedDates[index % fixedDates.length],
}));

export function findFallbackProduct(identifier: string) {
  return fallbackProducts.find(
    (product) => product.slug === identifier.toLowerCase() || product.id === identifier,
  );
}

export function getFallbackPage(filters: {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  sort?: string;
  page?: number;
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
  ids?: string[];
}): ProductPage {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 12;
  let items = fallbackProducts.filter((product) => product.isActive);

  if (filters.ids?.length) {
    items = items.filter((product) => filters.ids?.includes(product.id) || filters.ids?.includes(product.slug));
  }
  if (filters.search) {
    const query = filters.search.toLowerCase();
    items = items.filter((product) =>
      [product.name, product.description, product.brand, product.category]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }
  if (filters.category) {
    items = items.filter((product) => product.category.toLowerCase() === filters.category?.toLowerCase());
  }
  if (filters.subCategory) {
    items = items.filter(
      (product) => product.subCategory.toLowerCase() === filters.subCategory?.toLowerCase(),
    );
  }
  if (filters.brand) {
    items = items.filter((product) => product.brand.toLowerCase() === filters.brand?.toLowerCase());
  }
  if (filters.minPrice !== undefined) {
    items = items.filter((product) => product.price >= Number(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    items = items.filter((product) => product.price <= Number(filters.maxPrice));
  }

  items = [...items].sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "name":
        return a.name.localeCompare(b.name);
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  return {
    items: items.slice((safePage - 1) * limit, safePage * limit),
    total,
    page: safePage,
    totalPages,
    facets: buildFacets(fallbackProducts),
  };
}

export function buildFacets(products: ProductDTO[]): ProductPage["facets"] {
  const countValues = (values: string[]) => {
    const counts = new Map<string, number>();
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
    return [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => a.value.localeCompare(b.value));
  };

  const prices = products.map((product) => product.price);

  return {
    categories: countValues(products.map((product) => product.category)),
    subCategories: countValues(products.map((product) => product.subCategory)),
    brands: countValues(products.map((product) => product.brand)),
    priceRange: {
      min: Math.min(...prices, 0),
      max: Math.max(...prices, 100000),
    },
  };
}
