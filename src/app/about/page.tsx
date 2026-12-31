import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-paper text-ink">
      <section className="bg-editorial-grid border-b border-rule">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
            About PixelMart
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Built for independent creators and fast-moving product teams.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            PixelMart is a multi-vendor digital marketplace connecting makers of
            Next.js starters, UI kits, fonts, and developer tools directly with
            builders who want production-ready craft without starting from zero.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Curated Quality Gate",
              desc: "Every digital asset goes through admin review before appearing publicly so buyers always get verified, usable packages.",
            },
            {
              icon: Users,
              title: "90% Creator Revenue",
              desc: "Transparent 10% platform commission keeps earnings fair and predictable for solo designers and engineering studios.",
            },
            {
              icon: Sparkles,
              title: "AI-Powered Discovery",
              desc: "Describe your product idea in plain English and let our AI Finder surface matching templates, kits, and tools.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-sm border border-ink bg-surface p-6 shadow-ink-sm"
              >
                <Icon className="h-6 w-6 text-vermilion" />
                <h2 className="mt-4 font-display text-xl font-bold">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-sm border border-ink bg-ink p-8 text-paper shadow-ink">
          <h2 className="font-display text-2xl font-extrabold">
            How our security &amp; delivery model works
          </h2>
          <ul className="mt-5 grid gap-3 text-sm text-paper/80 sm:grid-cols-2">
            {[
              "Private Supabase Storage buckets—no public raw file URLs",
              "Server-verified Stripe checkout before unlocking downloads",
              "Role-based access control across Buyer, Seller, and Admin",
              "Verified purchaser reviews to prevent spam ratings",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-xs border border-acid bg-acid px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:bg-paper"
            >
              Explore Products
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/become-seller"
              className="rounded-xs border border-white/25 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:border-acid hover:text-acid"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
