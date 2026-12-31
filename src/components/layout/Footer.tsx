import Link from "next/link";
import { Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Layers className="h-4 w-4" />
              </span>
              <span className="text-base">
                Pixel<span className="text-indigo-600">Mart</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600">
              Curated digital assets, Next.js starter kits, UI systems, and
              developer tools from independent creators.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/products" className="hover:text-indigo-600">
                  Explore All Assets
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=nextjs-templates"
                  className="hover:text-indigo-600"
                >
                  Next.js Templates
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=ui-kits"
                  className="hover:text-indigo-600"
                >
                  UI Kits & Systems
                </Link>
              </li>
              <li>
                <Link href="/ai" className="hover:text-indigo-600">
                  AI Asset Finder
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Creators</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/become-seller" className="hover:text-indigo-600">
                  Become a Seller
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/seller"
                  className="hover:text-indigo-600"
                >
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/seller/products"
                  className="hover:text-indigo-600"
                >
                  Manage Listings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/login" className="hover:text-indigo-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-indigo-600">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard/buyer" className="hover:text-indigo-600">
                  Purchases & Downloads
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p>
            Secure payments powered by Stripe · Private delivery via Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
