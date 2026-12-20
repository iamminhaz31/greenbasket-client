import { requireRole } from "@/lib/session";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/dashboard/ProductForm";

export default async function AddProductPage() {
  await requireRole(["manager"]);

  return (
    <>
      <PageHeader
        title="Add Product"
        subtitle="Add a new grocery item to your store."
      />
      <ProductForm />
    </>
  );
}