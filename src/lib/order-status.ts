import type { Role } from "@/types";

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

type Transition = {
  to: OrderStatus;
  actors: Role[];
  requiresReason: boolean;
  label: string;
};

export const STATUS_TRANSITIONS: Record<OrderStatus, Transition[]> = {
  PENDING: [
    { to: "CONFIRMED", actors: ["ADMIN"], requiresReason: false, label: "Confirm order" },
    { to: "REJECTED", actors: ["ADMIN"], requiresReason: true, label: "Reject order" },
    { to: "CANCELLED", actors: ["USER", "ADMIN"], requiresReason: true, label: "Cancel order" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", actors: ["ADMIN"], requiresReason: false, label: "Mark shipped" },
    { to: "REJECTED", actors: ["ADMIN"], requiresReason: true, label: "Reject order" },
    { to: "CANCELLED", actors: ["USER", "ADMIN"], requiresReason: true, label: "Cancel order" },
  ],
  SHIPPED: [{ to: "DELIVERED", actors: ["ADMIN"], requiresReason: false, label: "Mark delivered" }],
  DELIVERED: [{ to: "RETURN_REQUESTED", actors: ["USER"], requiresReason: true, label: "Request return" }],
  RETURN_REQUESTED: [
    { to: "RETURNED", actors: ["ADMIN"], requiresReason: true, label: "Approve return" },
    { to: "RETURN_REJECTED", actors: ["ADMIN"], requiresReason: true, label: "Reject return" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; tone: string; dot: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    tone: "tone-warning",
    dot: "bg-warning",
    description: "Placed and waiting for admin confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    tone: "tone-brand",
    dot: "bg-brand",
    description: "Accepted by the operations team.",
  },
  SHIPPED: {
    label: "Shipped",
    tone: "tone-ochre",
    dot: "bg-brand-warm",
    description: "Handed to the courier partner.",
  },
  DELIVERED: {
    label: "Delivered",
    tone: "tone-success",
    dot: "bg-success",
    description: "Delivered to the customer.",
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "tone-danger",
    dot: "bg-danger",
    description: "Cancelled before shipping.",
  },
  REJECTED: {
    label: "Rejected",
    tone: "tone-danger",
    dot: "bg-danger",
    description: "Rejected by the operations team.",
  },
  RETURN_REQUESTED: {
    label: "Return requested",
    tone: "tone-ochre",
    dot: "bg-brand-warm",
    description: "Awaiting return review.",
  },
  RETURNED: {
    label: "Returned",
    tone: "tone-stone",
    dot: "bg-muted",
    description: "Return approved and stock restored.",
  },
  RETURN_REJECTED: {
    label: "Return rejected",
    tone: "tone-danger",
    dot: "bg-danger",
    description: "Return request was declined.",
  },
};

export const RETURN_WINDOW_DAYS = 7;

export function getAllowedTransitions(status: string, role: Role) {
  const key = status as OrderStatus;
  if (!STATUS_TRANSITIONS[key]) return [];
  return STATUS_TRANSITIONS[key].filter((transition) => transition.actors.includes(role));
}

export function canTransition(from: string, to: string, role: Role) {
  return getAllowedTransitions(from, role).some((transition) => transition.to === to);
}

export function isTerminal(status: string) {
  return TERMINAL_STATUSES.includes(status as OrderStatus);
}

export function transitionRequiresReason(from: string, to: string) {
  const transition = STATUS_TRANSITIONS[from as OrderStatus]?.find((item) => item.to === to);
  return transition?.requiresReason ?? false;
}

export function isWithinReturnWindow(deliveredAt?: string | Date) {
  if (!deliveredAt) return false;
  const deadline = new Date(deliveredAt).getTime() + RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() <= deadline;
}

export function statusMeta(status: string) {
  return STATUS_META[status as OrderStatus] ?? {
    label: status.replaceAll("_", " "),
    tone: "tone-stone",
    dot: "bg-muted",
    description: "",
  };
}

export function restoresStock(status: string) {
  return ["CANCELLED", "REJECTED", "RETURNED"].includes(status);
}
