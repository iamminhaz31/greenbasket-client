import { requireRole } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import StoreSettingsForm from "@/components/dashboard/StoreSettingsForm";

export default async function StoreSettingsPage() {
  await requireRole(["manager"]);

  return (
    <>
      <PageHeader
        title="Store Settings"
        subtitle="Customers see these details on your products."
      />
      <StoreSettingsForm />
    </>
  );
}