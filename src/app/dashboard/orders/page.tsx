import { requireRole } from "@/lib/session";
import MyOrders from "@/components/orders/MyOrders";

export default async function OrdersPage() {
  await requireRole(["customer"]);
  return <MyOrders />;
}