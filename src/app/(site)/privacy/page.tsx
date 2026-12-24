import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How GreenBasket collects, uses and protects your information.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-gray-700">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-gray-500">Last updated: December 2026</p>

      <p className="mt-6 leading-relaxed text-gray-700">
        GreenBasket is an online grocery marketplace. It is a student project built for learning,
        and online payments run in a test (sandbox) mode. This page explains what information we
        collect and how we use it.
      </p>

      <Section title="Information we collect">
        <p>
          When you create an account we collect your name, email address, photo link and the role
          you choose (customer or store manager). When you order we collect your delivery name,
          phone number and address. You can also add a phone number and address to your profile.
        </p>
        <p>
          If you log in with Google, we receive your name, email address and profile photo from
          Google. We do not receive your Google password.
        </p>
      </Section>

      <Section title="How we use your information">
        <ul className="list-disc space-y-1 pl-6">
          <li>To create and protect your account and keep you logged in.</li>
          <li>To process orders and show them to the store that sells the products.</li>
          <li>To send password reset emails when you ask for them.</li>
          <li>To show you statistics about your orders and activity.</li>
        </ul>
      </Section>

      <Section title="Payments">
        <p>
          Online payments are handled by SSLCommerz. We never see or store your card or mobile
          banking details. We only keep the transaction ID, the amount, the payment status and the
          time of the payment.
        </p>
      </Section>

      <Section title="AI shopping assistant">
        <p>
          The assistant uses Google Gemini. The text you type in the chat and a list of our
          products are sent to Google to prepare an answer. Your name, email, phone number and
          address are not sent. Please do not type private information in the chat.
        </p>
      </Section>

      <Section title="Cookies and storage">
        <p>
          We use a secure cookie to keep you logged in. Your cart is saved in your browser so it is
          still there when you come back.
        </p>
      </Section>

      <Section title="Sharing">
        <p>
          A store manager can see the delivery details of orders placed at their own store so the
          order can be delivered. We do not sell your information.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          You can view and update your name, photo, phone number and address on your profile page.
          To delete your account, contact us using the address below.
        </p>
      </Section>

      <Section title="Contact">
        <p>For any question about this policy, write to: minhajultanjil143@gmail.com</p>
      </Section>
    </article>
  );
}