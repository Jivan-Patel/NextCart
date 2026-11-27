import "server-only";
import { Types } from "mongoose";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { connectToDatabase } from "@/lib/mongodb";
import { calculateTotals } from "@/lib/pricing";
import type { CartDTO, CartItemDTO } from "@/types";

type PopulatedCartItem = {
  product: {
    _id: Types.ObjectId;
    slug: string;
    name: string;
    price: number;
    stock: number;
    images: string[];
    variants: { label: string; sku: string }[];
    isActive: boolean;
  } | null;
  variant: string;
  quantity: number;
};

type LeanCart = {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  items: PopulatedCartItem[];
};

type StoredCartItem = {
  product: Types.ObjectId;
  variant: string;
  quantity: number;
};

export function emptyCart(): CartDTO {
  return { items: [], itemCount: 0, subtotal: 0, shippingFee: 0, total: 0 };
}

export function cartFromItems(items: CartItemDTO[]): CartDTO {
  return { items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0), ...calculateTotals(items) };
}

function normalizeVariant(
  product: PopulatedCartItem["product"],
  variant?: string,
) {
  if (!product) return "Default";
  const requested = variant?.trim();
  const match = product.variants.find(
    (option) => option.label === requested || option.sku === requested,
  );
  return match?.label ?? product.variants[0]?.label ?? "Default";
}

function readProductRef(value: unknown) {
  if (value instanceof Types.ObjectId) return value.toString();
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "_id" in value) {
    const id = (value as { _id: unknown })._id;
    if (id instanceof Types.ObjectId) return id.toString();
    if (typeof id === "string") return id;
  }
  return null;
}

async function findProducts(ids: Types.ObjectId[]) {
  if (!ids.length) return [];
  return Product.find({ _id: { $in: ids }, isActive: true })
    .select("name slug price stock images variants isActive")
    .lean<
      {
        _id: Types.ObjectId;
        slug: string;
        name: string;
        price: number;
        stock: number;
        images: string[];
        variants: { label: string; sku: string }[];
        isActive: boolean;
      }[]
    >();
}

function toStoredItems(
  products: Awaited<ReturnType<typeof findProducts>>,
  incoming: CartItemDTO[],
): StoredCartItem[] {
  const map = new Map<string, StoredCartItem>();

  for (const item of incoming) {
    if (!Types.ObjectId.isValid(item.productId)) continue;
    const productId = new Types.ObjectId(item.productId);
    const product = products.find((entry) => entry._id.toString() === productId.toString());
    if (!product || !product.isActive || product.stock <= 0) continue;

    const variant = normalizeVariant(product, item.variant);
    const key = `${productId.toString()}::${variant}`;
    const quantity = Math.min(Math.max(1, item.quantity), product.stock);
    const existing = map.get(key);
    map.set(key, {
      product: productId,
      variant,
      quantity: Math.min(quantity + (existing?.quantity ?? 0), product.stock),
    });
  }

  return [...map.values()];
}

export async function getCart(userId: string): Promise<CartDTO> {
  if (!Types.ObjectId.isValid(userId)) return emptyCart();
  try {
    await connectToDatabase();
    const cart = await Cart.findOne({ user: new Types.ObjectId(userId) })
      .populate({ path: "items.product", model: Product, match: { isActive: true } })
      .lean<LeanCart | null>();

    if (!cart) return emptyCart();

    const items: CartItemDTO[] = cart.items.flatMap((entry) => {
      const product = entry.product;
      if (!product || !product.isActive) return [];
      return [
        {
          productId: product._id.toString(),
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0] ?? "",
          variant: entry.variant,
          quantity: Math.min(entry.quantity, Math.max(product.stock, 1)),
          stock: product.stock,
        },
      ];
    });

    return cartFromItems(items);
  } catch {
    return emptyCart();
  }
}

export async function mergeCart(userId: string, incoming: CartItemDTO[]): Promise<CartDTO> {
  if (!Types.ObjectId.isValid(userId)) return emptyCart();
  await connectToDatabase();

  const current = await Cart.findOne({ user: new Types.ObjectId(userId) }).lean<{
    items: { product: unknown; variant: string; quantity: number }[];
  } | null>();
  const currentItems: CartItemDTO[] = (current?.items ?? []).flatMap((entry) => {
    const productId = readProductRef(entry.product);
    if (!productId) return [];
    return [
      {
        productId,
        slug: "",
        name: "",
        price: 0,
        image: "",
        variant: entry.variant,
        quantity: entry.quantity,
        stock: 0,
      },
    ];
  });

  const ids = [...incoming, ...currentItems]
    .map((item) => item.productId)
    .filter((id) => Types.ObjectId.isValid(id));
  const products = await findProducts([...new Set(ids)].map((id) => new Types.ObjectId(id)));

  const existingStored = toStoredItems(products, currentItems);
  const incomingStored = toStoredItems(products, incoming);
  const mergedMap = new Map<string, StoredCartItem>();

  for (const item of existingStored) {
    mergedMap.set(`${item.product.toString()}::${item.variant}`, item);
  }
  for (const item of incomingStored) {
    const key = `${item.product.toString()}::${item.variant}`;
    const existing = mergedMap.get(key);
    const product = products.find((entry) => entry._id.toString() === item.product.toString());
    const stock = product?.stock ?? 0;
    mergedMap.set(key, {
      ...item,
      quantity: Math.min((existing?.quantity ?? 0) + item.quantity, stock),
    });
  }

  await Cart.findOneAndUpdate(
    { user: new Types.ObjectId(userId) },
    { $set: { items: [...mergedMap.values()] } },
    { upsert: true, new: true },
  );

  return getCart(userId);
}

export async function setCartItems(userId: string, incoming: CartItemDTO[]): Promise<CartDTO> {
  if (!Types.ObjectId.isValid(userId)) return emptyCart();
  await connectToDatabase();

  const ids = incoming
    .map((item) => item.productId)
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id));
  const products = await findProducts([...new Set(ids.map((id) => id.toString()))].map((id) => new Types.ObjectId(id)));
  const storedItems = toStoredItems(products, incoming);

  await Cart.findOneAndUpdate(
    { user: new Types.ObjectId(userId) },
    { $set: { items: storedItems } },
    { upsert: true, new: true },
  );

  return getCart(userId);
}

export async function clearCart(userId: string) {
  if (!Types.ObjectId.isValid(userId)) return;
  try {
    await connectToDatabase();
    await Cart.updateOne({ user: new Types.ObjectId(userId) }, { $set: { items: [] } });
  } catch {
    return;
  }
}
