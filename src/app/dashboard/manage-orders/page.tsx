import { requireRole } from "@/lib/session";
import ManageOrders from "@/components/orders/ManageOrders";

export default async function ManageOrdersPage() {
  await requireRole(["manager"]);
  return <ManageOrders />;
}