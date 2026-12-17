import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact Us | BuyandSellers.com",
  description: "Reach the BuyandSellers.com support and dispute resolution team.",
};

export default function ContactPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6 text-neutral-800">
      <Link href="/" className="text-sm font-semibold text-green-700 hover:underline">
        ← Back to BuyandSellers.com
      </Link>
      <h1 className="text-3xl font-extrabold text-black">Contact Us</h1>
      <p className="text-sm leading-relaxed">
        Need help with an order, seller verification, escrow dispute, or advertising/partnership inquiry? Reach out to our support team directly:
      </p>

      <div className="p-5 border border-neutral-200 rounded-xl bg-neutral-50 space-y-3 text-sm">
        <p><strong>Platform:</strong> BuyandSellers.com</p>
        <p><strong>Creator / Operator:</strong> Chingo</p>
        <p><strong>Location:</strong> Nigeria</p>
        <p>
          <strong>Support Email:</strong>{" "}
          <a href="mailto:support@buyandsellers.com" className="text-green-700 font-semibold hover:underline">
            support@buyandsellers.com
          </a>
        </p>
        <p>
          <strong>Order &amp; Dispute Support:</strong> Sign in on the{" "}
          <Link href="/" className="text-green-700 font-semibold hover:underline">homepage</Link>{" "}
          and click <strong>Contact Us</strong> in the top header to message the admin team directly.
        </p>
      </div>
    </main>
  );
}
