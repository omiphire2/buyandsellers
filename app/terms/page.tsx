import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service & Escrow Rules | BuyandSellers.com",
  description: "Rules governing buyer and seller listings, escrow protection, disputes, commissions, and payouts on BuyandSellers.com.",
};

export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6 text-neutral-800">
      <Link href="/" className="text-sm font-semibold text-green-700 hover:underline">
        ← Back to BuyandSellers.com
      </Link>
      <h1 className="text-3xl font-extrabold text-black">Terms of Service &amp; Escrow Rules</h1>
      <p className="text-xs text-neutral-500">Last updated: December 2026</p>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">1. Marketplace Listings &amp; Accounts</h2>
        <p>
          All users must provide accurate account information. Sellers are responsible for accurately describing their products, prices, quantities, and delivery terms. Prohibited, counterfeit, stolen, or illegal items are strictly banned and will result in immediate listing removal and account suspension.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">2. Escrow Protection</h2>
        <p>
          To protect both parties, all negotiations and payments must stay strictly inside BuyandSellers.com. When a buyer pays for an order, funds are held in platform escrow until delivery is confirmed. Any payment sent directly outside BuyandSellers.com is not covered by our escrow protection.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">3. Disputes &amp; Resolution</h2>
        <p>
          If an item arrives damaged, significantly different from its description, or fails to arrive, the buyer must open a dispute through the platform before confirming delivery. Our admin team reviews chat logs, order details, and submitted evidence to determine whether to refund the buyer or release funds to the seller.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">4. Commissions &amp; Seller Payouts</h2>
        <p>
          Upon delivery confirmation, the applicable platform commission is deducted automatically and the net earnings are credited to the seller&apos;s available balance. Sellers may withdraw eligible earnings to their verified Nigerian bank account via Paystack, subject to verification checks and minimum withdrawal rules.
        </p>
      </section>
    </main>
  );
}
