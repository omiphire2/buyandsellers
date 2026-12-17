import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
        <div className="space-y-2">
          <Link href="/" className="text-white font-extrabold text-lg tracking-tight">
            BuyandSellers.com
          </Link>
          <p className="text-neutral-400 leading-relaxed">
            A secure, escrow-protected wholesale marketplace connecting verified buyers and sellers across Nigeria.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-semibold uppercase tracking-wider text-[11px]">Marketplace</h3>
          <ul className="space-y-1.5">
            <li><Link href="/" className="hover:text-green-400 transition">Home &amp; All Categories</Link></li>
            <li><Link href="/about" className="hover:text-green-400 transition">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-green-400 transition">Contact Support</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-semibold uppercase tracking-wider text-[11px]">Legal &amp; Escrow</h3>
          <ul className="space-y-1.5">
            <li><Link href="/privacy" className="hover:text-green-400 transition">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-green-400 transition">Terms of Service &amp; Escrow Rules</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-semibold uppercase tracking-wider text-[11px]">Buyer Protection</h3>
          <p className="text-neutral-400 leading-relaxed">
            Always negotiate and pay strictly inside BuyandSellers.com escrow. Never transfer funds outside the platform.
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="max-w-[1440px] mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} BuyandSellers.com. All rights reserved.</p>
          <p>
            Created by <span className="text-white font-semibold">Chingo</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
