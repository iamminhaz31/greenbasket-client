import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using GreenBasket.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-gray-700">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-gray-500">Last updated: December 2026</p>

      <p className="mt-6 leading-relaxed text-gray-700">
        By using GreenBasket you agree to these terms. GreenBasket is a student project built for
        learning. Online payments run in a test (sandbox) mode and no real money is taken.
      </p>

      <Section title="Accounts">
        <p>
          You must give correct information when you register and keep your password safe. You are
          responsible for what happens under your account. We may deactivate accounts that break
          these terms.
        </p>
      </Section>

      <Section title="Customers">
        <p>
          Prices, discounts and stock are shown by the stores and are checked again when you place
          an order. A delivery charge may be added. You can cancel an order while it is still
          pending or confirmed.
        </p>
      </Section>

      <Section title="Store managers">
        <p>
          Store managers must list only real products with correct prices, stock and photos, and
          must update the status of their orders honestly.
        </p>
      </Section>

      <Section title="Payments">
        <p>
          You can pay by Cash on Delivery or online with SSLCommerz. If a paid order is cancelled, a
          refund is marked as pending and handled by the store or the platform owner.
        </p>
      </Section>

      <Section title="AI assistant">
        <p>
          The AI assistant may make mistakes. Please check prices, stock and product details on the
          product page before you order. It does not give medical advice.
        </p>
      </Section>

      <Section title="Acceptable use">
        <p>
          Do not misuse the website, try to break its security, or place fake orders. We may change
          or stop the service at any time.
        </p>
      </Section>

      <Section title="Contact">
        <p>For any question about these terms, write to: minhajultanjil143@gmail.com</p>
      </Section>
    </article>
  );
}