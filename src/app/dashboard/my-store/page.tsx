import { requireRole } from "@/lib/session";
import MyStoreProducts from "@/components/dashboard/MyStoreProducts";

export default async function MyStorePage() {
  await requireRole(["manager"]);
  return <MyStoreProducts />;
}