import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | BuyandSellers.com",
  description: "Learn about BuyandSellers.com, our escrow-first marketplace model, and our creator Chingo.",
};

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6 text-neutral-800">
      <Link href="/" className="text-sm font-semibold text-green-700 hover:underline">
        ← Back to BuyandSellers.com
      </Link>
      <h1 className="text-3xl font-extrabold text-black">About BuyandSellers.com</h1>

      <p className="text-sm leading-relaxed">
        BuyandSellers.com is a Nigerian wholesale and retail e-commerce marketplace built to make online trading safer for both buyers and merchants. Every order uses built-in escrow protection so buyers pay with confidence and sellers receive guaranteed payouts once delivery is confirmed.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-1">
          <h2 className="font-bold text-black text-sm">Verified Sellers</h2>
          <p className="text-xs text-neutral-600">Bank-name resolution via Paystack, NIN checks, CAC documentation, and face-scan verification.</p>
        </div>
        <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-1">
          <h2 className="font-bold text-black text-sm">Escrow First</h2>
          <p className="text-xs text-neutral-600">Funds stay safely held until the buyer receives the order and confirms delivery.</p>
        </div>
        <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-1">
          <h2 className="font-bold text-black text-sm">Direct Support</h2>
          <p className="text-xs text-neutral-600">Dedicated dispute handling and transparent platform rules to keep trading fair.</p>
        </div>
      </div>

      <section className="space-y-2 text-sm leading-relaxed pt-2">
        <h2 className="text-lg font-bold text-black">Who Operates This Platform</h2>
        <p>
          BuyandSellers.com is created and maintained by <strong>Chingo</strong>, focused on building practical, secure digital commerce tools tailored for buyers and merchants in Nigeria.
        </p>
      </section>
    </main>
  );
}
