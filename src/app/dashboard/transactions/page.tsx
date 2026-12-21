import { requireRole } from "@/lib/session";
import Transactions from "@/components/admin/Transactions";

export default async function TransactionsPage() {
  await requireRole(["admin"]);
  return <Transactions />;
}