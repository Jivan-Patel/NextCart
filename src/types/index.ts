export type Role = "USER" | "ADMIN";

export type ProductVariant = {
  label: string;
  sku: string;
};

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  badge?: string;
  featured: boolean;
  newArrival: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CartItemDTO = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
};

export type CartDTO = {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderItemDTO = {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
};

export type StatusHistoryEntry = {
  status: string;
  changedBy: string;
  role: Role;
  note?: string;
  changedAt: string;
};

export type OrderDTO = {
  id: string;
  orderNumber: string;
  user: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: string;
  statusHistory: StatusHistoryEntry[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewDTO = {
  id: string;
  product: string;
  user: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type UserDTO = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  createdAt: string;
  orderCount?: number;
};

export type DashboardStats = {
  orders: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelled: number;
    returnRequests: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
  };
  revenueSeries: { label: string; amount: number }[];
  totals: {
    products: number;
    customers: number;
    lowStock: number;
    reviews: number;
  };
  recentOrders: OrderDTO[];
  lowStockProducts: ProductDTO[];
  topProducts: { name: string; units: number; revenue: number }[];
};

export type ActionResult<T = undefined> = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export type ProductFilters = {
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
};

export type ProductPage = {
  items: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  facets: {
    categories: { value: string; count: number }[];
    subCategories: { value: string; count: number }[];
    brands: { value: string; count: number }[];
    priceRange: { min: number; max: number };
  };
};
