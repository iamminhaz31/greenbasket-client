export type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  image: string;
  storeId: string;
  storeName: string;
  createdAt: string;
  updatedAt: string;
};

export type Store = {
  _id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  isActive: boolean;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  finalPrice: number;
  quantity: number;
  lineTotal: number;
};

export type DeliveryInfo = {
  name: string;
  phone: string;
  address: string;
};

export type Order = {
  _id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  delivery: DeliveryInfo;
  paymentMethod: "cod" | "online";
  paymentStatus: "paid" | "unpaid";
  transactionId: string | null;
  bankTransactionId?: string | null;
  refundStatus?: "pending" | null;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  createdAt: string;
  updatedAt: string;
};

// A problem the server found in the cart (removed product or not enough stock)
export type CartIssue = {
  productId: string;
  type: "unavailable" | "stock";
  message: string;
  available?: number;
};

export type QuoteGroup = {
  storeId: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
};

export type QuoteResult = {
  groups: QuoteGroup[];
  summary: {
    itemCount: number;
    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;
  };
  issues: CartIssue[];
  delivery: { charge: number; freeAbove: number };
};