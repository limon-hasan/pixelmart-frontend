import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-ink bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-xs border border-white/20 px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-acid">
              <span className="h-1.5 w-1.5 rounded-full bg-acid" />
              Independent Digital Foundry
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-paper/70">
              Hand-reviewed Next.js starters, variable typefaces, UI kits, and
              developer assets delivered privately right after checkout.
            </p>
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-1.5 border-b border-vermilion pb-0.5 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:text-acid"
            >
              Open a creator shop
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-paper/45">
                01 / Catalog
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
                <li>
                  <Link href="/products" className="hover:text-acid">
                    Explore All Assets
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=nextjs-templates"
                    className="hover:text-acid"
                  >
                    Next.js Templates
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=ui-kits"
                    className="hover:text-acid"
                  >
                    UI Kits & Systems
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=fonts-typography"
                    className="hover:text-acid"
                  >
                    Fonts & Typography
                  </Link>
                </li>
                <li>
                  <Link href="/ai" className="hover:text-acid">
                    AI Asset Finder
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-paper/45">
                02 / Creators
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
                <li>
                  <Link href="/become-seller" className="hover:text-acid">
                    Become a Seller
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/seller" className="hover:text-acid">
                    Seller Studio
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/seller/products"
                    className="hover:text-acid"
                  >
                    Manage Listings
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-paper/45">
                03 / Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
                <li>
                  <Link href="/login" className="hover:text-acid">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-acid">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/buyer" className="hover:text-acid">
                    Library & Downloads
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Wordmark */}
        <div className="overflow-hidden py-6 select-none">
          <p className="font-display text-[clamp(3.2rem,14vw,11rem)] font-extrabold leading-[0.84] tracking-[-0.04em] text-paper">
            PIXEL<span className="text-vermilion">MART</span>
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-5 font-mono text-[11px] text-paper/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PIXELMART. ALL RIGHTS RESERVED.</p>
          <p>STRIPE CHECKOUT · SUPABASE SIGNED DELIVERY</p>
        </div>
      </div>
    </footer>
  );
}
