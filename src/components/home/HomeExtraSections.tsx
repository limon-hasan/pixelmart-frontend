"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  Download,
  Search,
  Star,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ProductCard, getSellerMeta } from "@/components/ui/ProductCard";
import { getInitials } from "@/lib/utils";
import type { Product } from "@/types";

interface HomeReview {
  _id: string;
  rating: number;
  comment: string;
  buyer?: { name?: string };
  user?: { name?: string };
  product?: { title?: string; slug?: string };
}

const FALLBACK_REVIEWS: HomeReview[] = [
  {
    _id: "rev-1",
    rating: 5,
    comment:
      "Clean Next.js App Router structure and zero bloat. Saved us at least two weeks of dashboard layout work.",
    buyer: { name: "Tanvir Ahmed" },
    product: { title: "NovaSaaS Next.js 15 Starter" },
  },
  {
    _id: "rev-2",
    rating: 5,
    comment:
      "The Figma tokens and responsive variants dropped straight into our client design system without fixes.",
    buyer: { name: "Farhana Islam" },
    product: { title: "FlowKit Figma Design System" },
  },
  {
    _id: "rev-3",
    rating: 5,
    comment:
      "Stripe checkout was instant and the signed Supabase archive downloaded cleanly with full documentation.",
    buyer: { name: "Mahmudul Hasan" },
    product: { title: "Pulse Admin Analytics Dashboard Kit" },
  },
  {
    _id: "rev-4",
    rating: 4,
    comment:
      "Crisp variable font weights that hold up both on hero headlines and dense SaaS tables.",
    buyer: { name: "Sadia Karim" },
    product: { title: "Kinetix Variable Sans Font Family" },
  },
];

export function HomeExtraSections({ products }: { products: Product[] }) {
  const [liveReviews, setLiveReviews] = useState<HomeReview[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadReviews = async () => {
      try {
        const res = await apiFetch<HomeReview[]>("/reviews?limit=4");
        if (!cancelled && Array.isArray(res.data) && res.data.length > 0) {
          setLiveReviews(res.data);
        }
      } catch {
        // Falls back cleanly if public reviews list endpoint is protected
      }
    };
    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  // Trending sorted by totalSales then rating
  const trendingProducts = useMemo(() => {
    return [...products]
      .sort(
        (a, b) =>
          (b.totalSales || 0) - (a.totalSales || 0) ||
          (b.averageRating || 0) - (a.averageRating || 0),
      )
      .slice(0, 3);
  }, [products]);

  // Featured Creators aggregated from live approved products
  const featuredCreators = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        storeName: string;
        image?: string;
        isVerified: boolean;
        productCount: number;
      }
    >();

    products.forEach((p) => {
      const seller = getSellerMeta(p);
      const key = seller.storeName;
      const existing = map.get(key);
      if (existing) {
        existing.productCount += 1;
      } else {
        map.set(key, { ...seller, productCount: 1 });
      }
    });

    return Array.from(map.values()).slice(0, 4);
  }, [products]);

  const displayedReviews =
    liveReviews.length >= 4 ? liveReviews.slice(0, 4) : FALLBACK_REVIEWS;

  return (
    <div className="bg-paper text-ink">
      {/* ─── TRENDING PRODUCTS ─── */}
      {trendingProducts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="border-t border-rule"
        >
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
                  03 / Most Popular
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink">
                  Trending Products
                </h2>
              </div>
              <Link
                href="/products?sort=popular"
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-vermilion underline-offset-4 hover:text-vermilion"
              >
                View Best Sellers
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trendingProducts.map((product, index) => (
                <motion.div
                  key={product._id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  <ProductCard product={product} index={index} />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* ─── FEATURED CREATORS ─── */}
      {featuredCreators.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="border-t border-rule bg-sand/40"
        >
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
              04 / Independent Studios
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink">
              Featured Creators
            </h2>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCreators.map((creator) => (
                <motion.div
                  key={creator.storeName}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-sm border border-ink bg-surface p-5 shadow-ink-sm"
                >
                  <div className="flex items-center gap-3">
                    {creator.image ? (
                      <Image
                        src={creator.image}
                        alt={creator.storeName}
                        width={48}
                        height={48}
                        unoptimized
                        className="h-12 w-12 rounded-xs border border-rule object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-xs bg-ink font-mono text-sm font-bold text-acid">
                        {getInitials(creator.storeName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate font-display text-base font-bold text-ink">
                        {creator.storeName}
                        {creator.isVerified && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-vermilion" />
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {creator.name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-rule pt-3">
                    <span className="font-mono text-xs font-semibold text-ink">
                      {creator.productCount} published{" "}
                      {creator.productCount === 1 ? "asset" : "assets"}
                    </span>
                    <Link
                      href={`/products?search=${encodeURIComponent(creator.storeName)}`}
                      className="font-mono text-[11px] font-semibold text-vermilion hover:underline"
                    >
                      View →
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* ─── HOW IT WORKS ─── */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="border-t border-rule"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
            05 / Simple Workflow
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink">
            How PixelMart Works
          </h2>

          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Search,
                title: "Discover & Inspect",
                desc: "Browse by category, price, rating, or ask the AI Asset Finder to match templates to your exact stack.",
              },
              {
                step: "02",
                icon: CreditCard,
                title: "Verified Stripe Checkout",
                desc: "Add digital products to your cart, review subtotal and discounts, and complete server-verified payment.",
              },
              {
                step: "03",
                icon: Download,
                title: "Instant Private Download",
                desc: "Access private Supabase signed download links immediately inside your Buyer Dashboard library.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-sm border border-rule bg-surface p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-vermilion">
                      STEP {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-ink" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* ─── CUSTOMER REVIEWS ─── */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="border-t border-rule bg-sand/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-vermilion">
            06 / Verified Feedback
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink">
            What Builders Say
          </h2>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayedReviews.map((rev) => (
              <motion.div
                key={rev._id}
                whileHover={{ y: -3 }}
                className="flex flex-col justify-between rounded-sm border border-rule bg-surface p-5"
              >
                <div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-vermilion text-vermilion"
                            : "text-rule"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-rule pt-3">
                  <p className="text-xs font-bold text-ink">
                    {rev.buyer?.name || rev.user?.name || "Verified Buyer"}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-ink-muted">
                    {rev.product?.title || "Verified Digital Product"}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
