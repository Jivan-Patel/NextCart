import "server-only";
import { Types } from "mongoose";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { connectToDatabase } from "@/lib/mongodb";
import { clearCart, getCart } from "@/lib/services/cart.service";
import { calculateTotals } from "@/lib/pricing";
import {
  canTransition,
  isWithinReturnWindow,
  restoresStock,
  transitionRequiresReason,
} from "@/lib/order-status";
import { generateOrderNumber } from "@/lib/utils";
import type { Role, OrderDTO, ShippingAddress, StatusHistoryEntry } from "@/types";

const ACTIVE_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED"];
const RETURN_STATUSES = ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"];

export class OrderError extends Error {
  code: number;

  constructor(message: string, code = 400) {
    super(message);
    this.code = code;
  }
}

type PopulatedUser = { _id: Types.ObjectId; name: string; email: string };

export type LeanOrder = {
  _id: Types.ObjectId;
  orderNumber: string;
  user: Types.ObjectId | PopulatedUser | null;
  items: {
    product: Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: string;
  statusHistory: (Omit<StatusHistoryEntry, "changedAt"> & { changedAt: Date | string })[];
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

function userIdOf(user: LeanOrder["user"]) {
  if (!user) return "";
  if (typeof user === "object" && "_id" in user) return user._id.toString();
  return String(user);
}

function customerOf(user: LeanOrder["user"]) {
  if (!user || typeof user !== "object" || !("name" in user)) return { name: undefined, email: undefined };
  return { name: user.name, email: user.email };
}

export function serializeOrder(order: LeanOrder): OrderDTO {
  const customer = customerOf(order.user);
  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    user: userIdOf(order.user),
    customerName: customer.name,
    customerEmail: customer.email,
    items: order.items.map((item) => ({
      product: item.product.toString(),
      name: item.name,
      image: item.image,
      price: item.price,
      variant: item.variant,
      quantity: item.quantity,
    })),
    shippingAddress: order.shippingAddress,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: "COD",
    status: order.status,
    statusHistory: order.statusHistory.map((entry) => ({
      status: entry.status,
      changedBy: entry.changedBy,
      role: entry.role,
      note: entry.note,
      changedAt: new Date(entry.changedAt).toISOString(),
    })),
    deliveredAt: order.deliveredAt ? new Date(order.deliveredAt).toISOString() : undefined,
    createdAt: new Date(order.createdAt).toISOString(),
    updatedAt: new Date(order.updatedAt).toISOString(),
  };
}

function populateUser() {
  return { path: "user", model: User, select: "name email" };
}

export async function placeOrder(userId: string, address: ShippingAddress): Promise<OrderDTO> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId)) throw new OrderError("You must be signed in.", 401);

  const cart = await getCart(userId);
  if (!cart.items.length) throw new OrderError("Your cart is empty. Add products before checkout.", 409);

  const user = await User.findById(userId).select("name").lean<{ _id: Types.ObjectId; name: string } | null>();
  if (!user) throw new OrderError("Account not found.", 401);

  const ids = cart.items.map((item) => item.productId).filter((id) => Types.ObjectId.isValid(id));
  const products = await Product.find({ _id: { $in: ids }, isActive: true }).lean<
    {
      _id: Types.ObjectId;
      name: string;
      price: number;
      stock: number;
      images: string[];
      variants: { label: string; sku: string }[];
    }[]
  >();
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const items = cart.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) throw new OrderError("One or more products are no longer available.", 409);
    if (product.stock < item.quantity) {
      throw new OrderError(`${product.name} has only ${product.stock} units left.`, 409);
    }
    const variant = product.variants.find(
      (option) => option.label === item.variant || option.sku === item.variant,
    );
    return {
      product: product._id,
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      variant: variant?.label ?? product.variants[0]?.label ?? "Default",
      quantity: item.quantity,
    };
  });

  const totals = calculateTotals(items);
  const decremented: Types.ObjectId[] = [];

  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true },
      );
      if (!updated) throw new OrderError(`${item.name} went out of stock. Please review your cart.`, 409);
      decremented.push(item.product);
    }
  } catch (error) {
    for (const productId of decremented) {
      const item = items.find((entry) => entry.product.toString() === productId.toString());
      if (item) await Product.updateOne({ _id: productId }, { $inc: { stock: item.quantity } });
    }
    throw error;
  }

  const changedAt = new Date().toISOString();
  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new Types.ObjectId(userId),
    items,
    shippingAddress: address,
    ...totals,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: user.name,
        role: "USER",
        note: "Order placed successfully.",
        changedAt,
      },
    ],
  });

  await clearCart(userId);
  return serializeOrder(order as unknown as LeanOrder);
}

export async function getOrderByIdentifier(id: string, userId?: string, role?: Role) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(id)) throw new OrderError("Order not found.", 404);
  const order = await Order.findById(new Types.ObjectId(id)).populate(populateUser()).lean<LeanOrder | null>();
  if (!order) throw new OrderError("Order not found.", 404);
  if ((role === "USER" || (!role && userId)) && userIdOf(order.user) !== userId) {
    throw new OrderError("Order not found.", 404);
  }
  return serializeOrder(order);
}

export async function listUserOrders(userId: string, filter = "ALL") {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId)) return [];
  const query: Record<string, unknown> = { user: new Types.ObjectId(userId) };
  if (filter === "ACTIVE") query.status = { $in: ACTIVE_STATUSES };
  if (filter === "DELIVERED") query.status = "DELIVERED";
  if (filter === "CANCELLED") query.status = { $in: ["CANCELLED", "REJECTED"] };
  if (filter === "RETURNS") query.status = { $in: RETURN_STATUSES };

  const orders = await Order.find(query).populate(populateUser()).sort({ createdAt: -1 }).lean<LeanOrder[]>();
  return orders.map(serializeOrder);
}

export async function listAllOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = options.page ?? 1;
  const limit = options.limit ?? 12;
  const query: Record<string, unknown> = {};

  if (options.status && options.status !== "ALL") query.status = options.status;
  if (options.search) {
    const pattern = new RegExp(options.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({ email: pattern }).select("_id").lean<{ _id: Types.ObjectId }[]>();
    query.$or = [
      { orderNumber: pattern },
      { user: { $in: matchingUsers.map((user) => user._id) } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate(populateUser())
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<LeanOrder[]>(),
    Order.countDocuments(query),
  ]);

  return {
    items: orders.map(serializeOrder),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function updateOrderStatus(input: {
  orderId: string;
  to: string;
  role: Role;
  actorId: string;
  reason?: string;
}): Promise<OrderDTO> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(input.orderId)) throw new OrderError("Order not found.", 404);

  const order = await Order.findById(new Types.ObjectId(input.orderId)).lean<LeanOrder | null>();
  if (!order) throw new OrderError("Order not found.", 404);
  if (input.role === "USER" && userIdOf(order.user) !== input.actorId) {
    throw new OrderError("You are not allowed to manage this order.", 403);
  }
  if (!canTransition(order.status, input.to, input.role)) {
    throw new OrderError(`Cannot change ${order.status.replaceAll("_", " ")} to ${input.to.replaceAll("_", " ")}.`, 409);
  }
  if (input.to === "RETURN_REQUESTED" && !isWithinReturnWindow(order.deliveredAt)) {
    throw new OrderError("The 7-day return window has closed.", 409);
  }
  if (transitionRequiresReason(order.status, input.to) && !input.reason) {
    throw new OrderError("A reason is required for this action.", 400);
  }

  const actor = await User.findById(input.actorId).select("name").lean<{ name: string } | null>();
  const changedAt = new Date();
  const update: Record<string, unknown> = {
    $set: { status: input.to },
    $push: {
      statusHistory: {
        status: input.to,
        changedBy: actor?.name ?? "System",
        role: input.role,
        note: input.reason,
        changedAt: changedAt.toISOString(),
      },
    },
  };
  if (input.to === "DELIVERED") update.$set = { status: input.to, deliveredAt: changedAt };

  const updated = await Order.findOneAndUpdate(
    { _id: new Types.ObjectId(input.orderId), status: order.status },
    update,
    { new: true },
  )
    .populate(populateUser())
    .lean<LeanOrder | null>();

  if (!updated) throw new OrderError("Order status changed recently. Please refresh and try again.", 409);

  if (input.to === "DELIVERED") {
    await RevenueEntry.create({ order: updated._id, type: "SALE", amount: updated.total });
  }
  if (input.to === "RETURNED") {
    await RevenueEntry.create({ order: updated._id, type: "REFUND", amount: -updated.total });
  }
  if (restoresStock(input.to)) {
    for (const item of updated.items) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }
  }

  return serializeOrder(updated);
}

export function cancelOrder(userId: string, orderId: string, reason: string) {
  return updateOrderStatus({ orderId, to: "CANCELLED", role: "USER", actorId: userId, reason });
}

export function requestReturn(userId: string, orderId: string, reason: string) {
  return updateOrderStatus({ orderId, to: "RETURN_REQUESTED", role: "USER", actorId: userId, reason });
}

export async function getDeliveredProductIds(userId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId)) return [];
  const orders = await Order.find({ user: new Types.ObjectId(userId), status: "DELIVERED" })
    .select("items.product")
    .lean<{ items: { product: Types.ObjectId }[] }[]>();
  return [...new Set(orders.flatMap((order) => order.items.map((item) => item.product.toString())))];
}
