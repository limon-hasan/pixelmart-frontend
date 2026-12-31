"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="border-t border-ink bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-12">
          {/* Brand + Contact */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-paper"
            >
              Pixel<span className="text-vermilion">Mart</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-paper/70">
              Multi-vendor digital marketplace for website templates, UI kits,
              source-code packages, typography, and developer tools from
              independent creators.
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-paper/70">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-acid" />
                support@pixelmart.dev
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-acid" />
                Dhaka, Bangladesh · Global Digital Delivery
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on X"
                className="flex h-9 w-9 items-center justify-center rounded-xs border border-white/20 text-paper transition-colors hover:border-acid hover:bg-acid hover:text-ink"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/limon-hasan"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xs border border-white/20 text-paper transition-colors hover:border-acid hover:bg-acid hover:text-ink"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com/in/limonhasan23"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xs border border-white/20 text-paper transition-colors hover:border-acid hover:bg-acid hover:text-ink"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-paper/45">
                01 / Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
                <li>
                  <Link href="/" className="hover:text-acid">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="hover:text-acid">
                    Explore Products
                  </Link>
                </li>
                <li>
                  <Link href="/ai" className="hover:text-acid">
                    AI Asset Finder
                  </Link>
                </li>
                <li>
                  <Link href="/become-seller" className="hover:text-acid">
                    Become a Seller
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-paper/45">
                02 / Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
                <li>
                  <Link href="/about" className="hover:text-acid">
                    About PixelMart
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-acid">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy-policy" className="hover:text-acid">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-acid">
                    Terms &amp; Conditions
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
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-acid">
                    Register
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-acid">
                    Cart &amp; Checkout
                  </Link>
                </li>
                <li>
                  <Link
                    href="/become-seller"
                    className="inline-flex items-center gap-1 text-acid hover:underline"
                  >
                    Start Selling
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Wordmark */}
        <div className="select-none overflow-hidden py-6">
          <p className="font-display text-[clamp(3rem,13vw,10rem)] font-extrabold leading-[0.84] tracking-[-0.04em] text-paper">
            PIXEL<span className="text-vermilion">MART</span>
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-5 font-mono text-[11px] text-paper/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} PIXELMART. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-acid">
              PRIVACY
            </Link>
            <Link href="/terms" className="hover:text-acid">
              TERMS
            </Link>
            <span>STRIPE · SUPABASE</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
