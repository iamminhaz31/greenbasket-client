import { requireRole } from "@/lib/session";
import ManageManagers from "@/components/admin/ManageManagers";

export default async function ManagersPage() {
  await requireRole(["admin"]);
  return <ManageManagers />;
}