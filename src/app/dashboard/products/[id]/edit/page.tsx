import { requireRole } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import EditProduct from "@/components/dashboard/EditProduct";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireRole(["manager"]);
  const { id } = await params;

  return (
    <>
      <PageHeader title="Edit Product" subtitle="Update the details of this product." />
      <EditProduct id={id} />
    </>
  );
}