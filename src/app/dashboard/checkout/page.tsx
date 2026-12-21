import { requireRole } from "@/lib/session";
import CheckoutFlow from "@/components/cart/CheckoutFlow";

export default async function CheckoutPage() {
  await requireRole(["customer"]);
  return <CheckoutFlow />;
}