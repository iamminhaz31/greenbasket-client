import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import PaymentResult from "@/components/payment/PaymentResult";

type PaymentPageProps = {
  params: Promise<{ status: string }>;
  searchParams: Promise<{ tran_id?: string; reason?: string }>;
};

const MODES = ["success", "fail", "cancel"] as const;

export default async function PaymentPage({ params, searchParams }: PaymentPageProps) {
  const { status } = await params;
  const { tran_id, reason } = await searchParams;

  const mode = MODES.find((item) => item === status);
  if (!mode) notFound();

  // The result page belongs to a logged-in customer
  const tranId = tran_id ?? "";
  await requireUser(`/payment/${mode}${tranId ? `?tran_id=${encodeURIComponent(tranId)}` : ""}`);

  return (
    <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <PaymentResult mode={mode} tranId={tranId} reason={reason} />
    </section>
  );
}