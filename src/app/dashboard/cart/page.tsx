import { requireRole } from "@/lib/session";
import CartView from "@/components/cart/CartView";

export default async function CartPage() {
  await requireRole(["customer"]);
  return <CartView />;
}