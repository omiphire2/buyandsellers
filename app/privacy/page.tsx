import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | BuyandSellers.com",
  description: "How BuyandSellers.com collects, uses, and protects user data, cookies, authentication, and advertising services.",
};

export default function PrivacyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6 text-neutral-800">
      <Link href="/" className="text-sm font-semibold text-green-700 hover:underline">
        ← Back to BuyandSellers.com
      </Link>
      <h1 className="text-3xl font-extrabold text-black">Privacy Policy</h1>
      <p className="text-xs text-neutral-500">Last updated: December 2026</p>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">1. Information We Collect</h2>
        <p>
          When you use BuyandSellers.com, we collect account information provided through authentication (such as your name, email address, and profile photo via Google OAuth/Supabase Auth). For sellers completing verification, we may also collect shop details, Nigerian bank account details for payout resolution, National Identification Number (NIN), CAC business registration images, and facial verification snapshots strictly for fraud prevention and trust review.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">2. How We Use Your Data</h2>
        <p>
          We use your information to operate marketplace listings, facilitate buyer–seller messaging, hold and release escrow payments, verify seller identities, resolve disputes, prevent fraud, and improve platform reliability. We do not sell your personal identification documents or payout credentials to third parties.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">3. Cookies &amp; Analytics</h2>
        <p>
          BuyandSellers.com uses essential cookies and local storage to keep you signed in, preserve your session state, and remember interface preferences. We may use analytics tools to understand aggregate traffic, page performance, and feature usage so we can keep the platform fast and mobile-friendly.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">4. Advertising &amp; Third-Party Services</h2>
        <p>
          We use third-party service providers to operate the platform, including <strong>Supabase</strong> (authentication and database storage), <strong>Paystack</strong> (payment processing, bank account verification, and payouts), <strong>Vercel</strong> (hosting), and <strong>Google AdSense</strong> (display advertising). Third-party ad vendors, including Google, may use cookies to serve ads based on a user&apos;s prior visits to this site or other websites. You can manage or opt out of personalized advertising through Google Ads Settings.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-lg font-bold text-black">5. Data Security &amp; Contact</h2>
        <p>
          Verification documents and sensitive account records are protected with authenticated access controls and encrypted transport (HTTPS). To request deletion or updates to your account data, visit our{" "}
          <Link href="/contact" className="text-green-700 font-semibold hover:underline">Contact page</Link>.
        </p>
      </section>
    </main>
  );
}
