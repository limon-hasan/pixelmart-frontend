"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Download,
  FileArchive,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import type { Product } from "@/types";
import { apiFetch } from "@/lib/api";
import {
  cn,
  formatFileSize,
  formatPrice,
  getEffectivePrice,
} from "@/lib/utils";
import {
  getCategoryMeta,
  getFileExt,
  getSellerMeta,
  ProductCard,
  ProductIndexRow,
} from "@/components/ui/ProductCard";

type SortKey = "featured" | "rating" | "price-asc" | "price-desc";
type ViewMode = "grid" | "index";

interface MarketplaceShowcaseProps {
  initialProducts: Product[];
  initialTotal: number;
}

export function MarketplaceShowcase({
  initialProducts,
  initialTotal,
}: MarketplaceShowcaseProps) {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [totalCount, setTotalCount] = useState<number>(
    initialTotal || initialProducts.length,
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    initialProducts.length === 0,
  );
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSlowWake, setIsSlowWake] = useState<boolean>(false);

  // Hero interactive state
  const [heroQuery, setHeroQuery] = useState("");
  const [activeSpecimen, setActiveSpecimen] = useState(0);

  // Live catalog filters
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Slide-over quick view drawer
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  // Auto-fetch if SSR timed out (e.g., Render cold start)
  useEffect(() => {
    if (initialProducts.length > 0) return;

    let cancelled = false;
    const slowTimer = window.setTimeout(() => {
      if (!cancelled) setIsSlowWake(true);
    }, 3000);

    const loadProducts = async () => {
      try {
        const res = await apiFetch<Product[]>("/products?limit=24", {
          cache: "no-store",
        });
        if (!cancelled) {
          const items = Array.isArray(res.data) ? res.data : [];
          setProducts(items);
          setTotalCount(res.meta?.total ?? items.length);
          setFetchError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setFetchError(
            err instanceof Error
              ? err.message
              : "Could not reach the catalog server.",
          );
        }
      } finally {
        window.clearTimeout(slowTimer);
        if (!cancelled) {
          setIsLoading(false);
          setIsSlowWake(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
      window.clearTimeout(slowTimer);
    };
  }, [initialProducts.length]);

  // Escape key & scroll lock for Quick Peek Drawer
  useEffect(() => {
    if (!quickViewProduct) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setQuickViewProduct(null);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [quickViewProduct]);

  const handleRetry = async () => {
    setIsLoading(true);
    setFetchError(null);
    setIsSlowWake(false);
    const slowTimer = window.setTimeout(() => setIsSlowWake(true), 3000);

    try {
      const res = await apiFetch<Product[]>("/products?limit=24", {
        cache: "no-store",
      });
      const items = Array.isArray(res.data) ? res.data : [];
      setProducts(items);
      setTotalCount(res.meta?.total ?? items.length);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to load products.",
      );
    } finally {
      window.clearTimeout(slowTimer);
      setIsLoading(false);
      setIsSlowWake(false);
    }
  };

  // Derive real categories & counts from loaded products
  const categories = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; name: string; count: number }
    >();
    products.forEach((product) => {
      const meta = getCategoryMeta(product);
      const existing = map.get(meta.slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(meta.slug, { slug: meta.slug, name: meta.name, count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [products]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      (p.tags || []).forEach((tag) => {
        const clean = tag.trim().toLowerCase();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag]) => tag);
  }, [products]);

  const studioStats = useMemo(() => {
    const stores = new Set<string>();
    let ratingSum = 0;
    let ratingCount = 0;

    products.forEach((p) => {
      const seller = getSellerMeta(p);
      stores.add(seller.storeName);
      if (p.averageRating > 0) {
        ratingSum += p.averageRating;
        ratingCount += 1;
      }
    });

    return {
      studioCount: stores.size,
      avgRating: ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : "—",
    };
  }, [products]);

  // Filtered + sorted catalog list
  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const cat = getCategoryMeta(p);
      if (selectedCategory !== "all" && cat.slug !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const seller = getSellerMeta(p);
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        cat.name.toLowerCase().includes(q) ||
        seller.storeName.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === "featured") {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    } else if (sortBy === "price-asc") {
      sorted.sort(
        (a, b) =>
          getEffectivePrice(a.price, a.discountPrice) -
          getEffectivePrice(b.price, b.discountPrice),
      );
    } else if (sortBy === "price-desc") {
      sorted.sort(
        (a, b) =>
          getEffectivePrice(b.price, b.discountPrice) -
          getEffectivePrice(a.price, a.discountPrice),
      );
    }
    return sorted;
  }, [products, catalogSearch, selectedCategory, sortBy]);

  const safeHeroIndex =
    products.length > 0 ? activeSpecimen % products.length : 0;
  const heroProduct = products[safeHeroIndex] || null;
  const heroSeller = heroProduct ? getSellerMeta(heroProduct) : null;
  const heroCategory = heroProduct ? getCategoryMeta(heroProduct) : null;

  const tickerItems = useMemo(() => {
    if (categories.length === 0) {
      return [
        "NEXT.JS TEMPLATES",
        "VARIABLE FONTS",
        "UI SYSTEMS",
        "VERIFIED STUDIOS",
        "PRIVATE SUPABASE DELIVERY",
        "STRIPE CHECKOUT",
      ];
    }
    return [
      ...categories.map((c) => `${c.name.toUpperCase()} (${c.count})`),
      `${totalCount || products.length} CURATED ASSETS`,
      "INSTANT SIGNED DOWNLOADS",
      "COMMERCIAL LICENSES",
    ];
  }, [categories, products.length, totalCount]);

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <div className="bg-paper text-ink">
      {/* ─── HERO: ASYMMETRIC EDITORIAL + INTERACTIVE SPECIMEN DECK ─── */}
      <section className="bg-editorial-grid border-b border-rule">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Left Copy Column */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-xs border border-ink bg-surface px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-ink shadow-[2px_2px_0px_#111110]">
              <span className="h-2 w-2 rounded-full bg-vermilion" />
              <span>
                {products.length > 0
                  ? `${totalCount || products.length} live releases · ${studioStats.studioCount} studios`
                  : "Live indie asset foundry"}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.8rem,6vw,4.75rem)] font-extrabold leading-[0.94] tracking-[-0.035em] text-ink">
              Ship sharper.
              <br />
              Skip the{" "}
              <span className="relative inline-block text-vermilion">
                blank
                <svg
                  viewBox="0 0 180 12"
                  className="absolute -bottom-1 left-0 w-full text-ink"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9.5C44 2.5 136 1.5 178 8"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              canvas.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
              Production-grade Next.js kits, variable typography, icon
              libraries, and UI systems crafted by independent creators—reviewed
              before listing, delivered privately after purchase.
            </p>

            {/* Live Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="shadow-ink-sm flex max-w-lg items-center gap-2 rounded-sm border border-ink bg-surface p-1.5"
            >
              <div className="flex flex-1 items-center gap-2 pl-2.5">
                <Search className="h-4 w-4 shrink-0 text-ink-muted" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Try font, SaaS dashboard, icons..."
                  className="w-full bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion"
              >
                Explore
              </button>
            </form>

            {/* Quick dynamic tag shortcuts */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                Trending:
              </span>
              {(topTags.length > 0
                ? topTags
                : ["font", "ui", "nextjs", "dashboard"]
              ).map((tag) => (
                <Link
                  key={tag}
                  href={`/products?search=${encodeURIComponent(tag)}`}
                  className="rounded-xs border border-rule bg-surface px-2.5 py-1 font-mono text-[11px] text-ink transition-colors hover:border-ink hover:bg-acid"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Live Specimen Switcher */}
          <div className="lg:col-span-6">
            {heroProduct && heroSeller && heroCategory ? (
              <div className="relative">
                {/* Offset backing card for physical stack feel */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 rounded-sm border border-ink bg-sand"
                />

                <div className="relative overflow-hidden rounded-sm border border-ink bg-surface shadow-ink">
                  {/* Card Chrome Header */}
                  <div className="flex items-center justify-between border-b border-rule bg-paper px-4 py-2.5">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-ink">
                      <span className="h-2 w-2 rounded-full bg-vermilion" />
                      Specimen {String(safeHeroIndex + 1).padStart(
                        2,
                        "0",
                      )} / {String(products.length).padStart(2, "0")}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSpecimen(
                            (prev) =>
                              (prev - 1 + products.length) % products.length,
                          )
                        }
                        aria-label="Previous featured asset"
                        className="flex h-7 w-7 items-center justify-center rounded-xs border border-rule bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSpecimen(
                            (prev) => (prev + 1) % products.length,
                          )
                        }
                        aria-label="Next featured asset"
                        className="flex h-7 w-7 items-center justify-center rounded-xs border border-rule bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Preview Image */}
                  <div key={heroProduct._id} className="animate-fade-up">
                    <Link
                      href={`/products/${heroProduct.slug}`}
                      className="relative block aspect-[16/10] w-full overflow-hidden border-b border-rule bg-sand"
                    >
                      <Image
                        src={heroProduct.thumbnail}
                        alt={heroProduct.title}
                        fill
                        unoptimized
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                      <span className="absolute left-3 top-3 rounded-xs border border-ink bg-acid px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                        {heroCategory.name}
                      </span>
                      <span className="absolute bottom-3 left-3 rounded-xs border border-ink bg-ink/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper">
                        {getFileExt(heroProduct.digitalAsset?.fileName)} ·{" "}
                        {heroProduct.digitalAsset?.fileSize
                          ? formatFileSize(heroProduct.digitalAsset.fileSize)
                          : "Instant download"}
                      </span>
                    </Link>

                    {/* Specimen Info Strip */}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${heroProduct.slug}`}
                            className="font-display text-2xl font-bold leading-tight tracking-tight text-ink hover:text-vermilion"
                          >
                            {heroProduct.title}
                          </Link>
                          <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
                            <span className="font-medium text-ink">
                              {heroSeller.storeName}
                            </span>
                            {heroSeller.isVerified && (
                              <BadgeCheck className="h-3.5 w-3.5 text-ink" />
                            )}
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-ink">
                              <Star className="h-3 w-3 fill-vermilion text-vermilion" />
                              {(heroProduct.averageRating || 0).toFixed(1)}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="font-mono text-2xl font-bold text-ink">
                            {formatPrice(
                              getEffectivePrice(
                                heroProduct.price,
                                heroProduct.discountPrice,
                              ),
                            )}
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                            {heroProduct.licenseType} license
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
                        {/* Clickable specimen progress bars */}
                        <div className="flex items-center gap-1.5">
                          {products.slice(0, 6).map((item, idx) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => setActiveSpecimen(idx)}
                              aria-label={`View ${item.title}`}
                              className={cn(
                                "h-2 rounded-xs transition-all",
                                idx === safeHeroIndex
                                  ? "w-7 bg-vermilion"
                                  : "w-2 bg-rule hover:bg-ink/40",
                              )}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(heroProduct)}
                            className="rounded-xs border border-rule bg-paper px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wide text-ink hover:border-ink"
                          >
                            Quick Peek
                          </button>
                          <Link
                            href={`/products/${heroProduct.slug}`}
                            className="inline-flex items-center gap-1 rounded-xs border border-ink bg-ink px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-paper hover:bg-vermilion"
                          >
                            Open
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Loading Skeleton for Specimen Card */
              <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink">
                <div className="flex items-center justify-between border-b border-rule bg-paper px-4 py-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    {isSlowWake
                      ? "Waking Render server (~30s)..."
                      : "Loading catalog..."}
                  </span>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-vermilion" />
                </div>
                <div className="aspect-[16/10] w-full animate-pulse bg-sand" />
                <div className="space-y-3 p-5">
                  <div className="h-6 w-2/3 animate-pulse rounded-xs bg-sand" />
                  <div className="h-4 w-1/2 animate-pulse rounded-xs bg-sand" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── TICKER MARQUEE ─── */}
      <div className="marquee-wrapper overflow-hidden border-b border-ink bg-ink py-3 text-paper">
        <div className="animate-pm-marquee flex items-center gap-8">
          {[...tickerItems, ...tickerItems, ...tickerItems].map(
            (label, idx) => (
              <div
                key={`${label}-${idx}`}
                className="flex shrink-0 items-center gap-8 font-mono text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                <span>{label}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-acid" />
              </div>
            ),
          )}
        </div>
      </div>

      {/* ─── LIVE DYNAMIC CATALOG EXPLORER ─── */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 border-b border-rule pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-vermilion">
              01 / Live Releases
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Fresh from the foundry
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 self-start border-b border-ink pb-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-vermilion hover:text-vermilion md:self-auto"
          >
            Browse full catalog ({totalCount || products.length})
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Dynamic Filter & View Toolbar */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-xs border px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors",
                selectedCategory === "all"
                  ? "border-ink bg-ink text-acid"
                  : "border-rule bg-surface text-ink hover:border-ink",
              )}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "rounded-xs border px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors",
                  selectedCategory === cat.slug
                    ? "border-ink bg-ink text-acid"
                    : "border-rule bg-surface text-ink hover:border-ink",
                )}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>

          {/* Search + Sort + Grid/Index Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xs border border-rule bg-surface px-2.5 py-1.5 focus-within:border-ink">
              <Search className="h-3.5 w-3.5 text-ink-muted" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Filter shown..."
                className="w-32 bg-transparent font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none sm:w-40"
              />
              {catalogSearch && (
                <button
                  type="button"
                  onClick={() => setCatalogSearch("")}
                  aria-label="Clear filter"
                  className="text-ink-muted hover:text-ink"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort products"
              className="rounded-xs border border-rule bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
            </select>

            <div className="flex overflow-hidden rounded-xs border border-rule bg-surface">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={cn(
                  "p-1.5 transition-colors",
                  viewMode === "grid"
                    ? "bg-ink text-paper"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("index")}
                aria-label="Index list view"
                className={cn(
                  "border-l border-rule p-1.5 transition-colors",
                  viewMode === "index"
                    ? "bg-ink text-paper"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Catalog Body */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-sm border border-rule bg-surface"
                >
                  <div className="aspect-[16/10] animate-pulse bg-sand" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 animate-pulse bg-sand" />
                    <div className="h-5 w-3/4 animate-pulse bg-sand" />
                    <div className="h-4 w-full animate-pulse bg-sand" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="rounded-sm border border-ink bg-surface p-10 text-center shadow-ink-sm">
              <p className="font-mono text-xs uppercase tracking-widest text-vermilion">
                Catalog Offline
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">
                Could not load live releases right now
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
                {fetchError}. Free-tier Render instances sometimes take 30–50s
                to wake up.
              </p>
              <button
                type="button"
                onClick={() => void handleRetry()}
                className="mt-5 inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-sm border border-dashed border-ink/40 bg-surface px-6 py-14 text-center">
              <p className="font-display text-xl font-bold text-ink">
                No assets match that filter
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Try clearing the search query or switching back to all
                categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCatalogSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-4 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper hover:bg-vermilion"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink-sm">
              <div className="hidden grid-cols-12 border-b border-ink bg-paper px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted sm:grid">
                <span className="col-span-5">Asset / Studio</span>
                <span className="col-span-3">Category / Format</span>
                <span className="col-span-4 text-right">Rating / Price</span>
              </div>
              {filteredProducts.map((product, index) => (
                <ProductIndexRow
                  key={product._id}
                  product={product}
                  index={index}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── ASYMMETRIC BENTO: WHY PIXELMART ─── */}
      <section className="border-t border-rule bg-sand/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-muted">
            02 / Built for Builders
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            {/* Large Obsidian Block */}
            <div className="flex flex-col justify-between rounded-sm border border-ink bg-ink p-7 text-paper shadow-ink lg:col-span-7">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-paper/50">
                <span>Quality Gate</span>
                <ShieldCheck className="h-5 w-5 text-acid" />
              </div>

              <div className="my-8">
                <h3 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Every listing ships clean—reviewed by humans, delivered via
                  private signed URLs.
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/70">
                  No dead zip links, no exposed storage buckets. Assets are
                  stored privately on Supabase and unlocked only after verified
                  Stripe checkout.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5">
                <div>
                  <p className="font-mono text-2xl font-bold text-acid">
                    {studioStats.studioCount || 2}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/60">
                    Active Studios
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-paper">
                    {studioStats.avgRating}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/60">
                    Avg Rating
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-vermilion">
                    {categories.length || 6}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/60">
                    Disciplines
                  </p>
                </div>
              </div>
            </div>

            {/* Right stacked blocks */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {/* Vermilion AI Finder Card */}
              <div className="hover-lift-ink rounded-sm border border-ink bg-vermilion p-6 text-paper">
                <p className="font-mono text-[11px] uppercase tracking-widest text-paper/80">
                  AI Asset Finder
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold leading-snug">
                  Describe what you are building. Get matched assets fast.
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "SaaS landing kit",
                    "Minimal variable font",
                    "Admin UI icons",
                  ].map((prompt) => (
                    <Link
                      key={prompt}
                      href={`/ai?q=${encodeURIComponent(prompt)}`}
                      className="rounded-xs border border-ink bg-paper px-2.5 py-1 font-mono text-[10px] font-semibold text-ink hover:bg-acid"
                    >
                      {prompt} →
                    </Link>
                  ))}
                </div>
              </div>

              {/* Creator Shop Block */}
              <div className="hover-lift-ink flex flex-1 flex-col justify-between rounded-sm border border-ink bg-surface p-6">
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    <span>Creator Program</span>
                    <Download className="h-4 w-4 text-ink" />
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-ink">
                    Sell the UI kits & codebases sitting in your repos.
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted">
                    Upload zips, manage pricing and discounts, and track orders
                    from one focused studio dashboard.
                  </p>
                </div>

                <Link
                  href="/become-seller"
                  className="mt-5 inline-flex items-center gap-1.5 self-start rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion"
                >
                  Apply as Seller
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SLIDE-OVER QUICK PEEK DRAWER ─── */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/55 backdrop-blur-[2px]"
          onClick={() => setQuickViewProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.title}
        >
          <aside
            className="animate-drawer-in flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-ink bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-rule bg-paper px-5 py-3.5">
              <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-muted">
                Quick Specimen Peek
              </div>
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                aria-label="Close preview"
                className="flex h-8 w-8 items-center justify-center rounded-xs border border-rule bg-surface text-ink hover:border-ink hover:bg-ink hover:text-paper"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Thumbnail */}
            <div className="relative aspect-[16/10] w-full shrink-0 border-b border-rule bg-sand">
              <Image
                src={quickViewProduct.thumbnail}
                alt={quickViewProduct.title}
                fill
                unoptimized
                sizes="512px"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-xs border border-ink bg-acid px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                {getCategoryMeta(quickViewProduct).name}
              </span>
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col p-6">
              <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
                {quickViewProduct.title}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1 font-medium text-ink">
                  {getSellerMeta(quickViewProduct).storeName}
                  {getSellerMeta(quickViewProduct).isVerified && (
                    <BadgeCheck className="h-3.5 w-3.5 text-ink" />
                  )}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-ink">
                  <Star className="h-3.5 w-3.5 fill-vermilion text-vermilion" />
                  {(quickViewProduct.averageRating || 0).toFixed(1)}
                </span>
                <span>·</span>
                <span className="uppercase">
                  {quickViewProduct.licenseType}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {quickViewProduct.description ||
                  quickViewProduct.shortDescription}
              </p>

              {/* File Meta Box */}
              <div className="mt-5 flex items-center gap-3 rounded-sm border border-rule bg-paper px-4 py-3">
                <FileArchive className="h-5 w-5 shrink-0 text-vermilion" />
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-semibold text-ink">
                    {quickViewProduct.digitalAsset?.fileName ||
                      "asset-bundle.zip"}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    {quickViewProduct.digitalAsset?.fileSize
                      ? formatFileSize(quickViewProduct.digitalAsset.fileSize)
                      : "Verified archive"}{" "}
                    ·{" "}
                    {quickViewProduct.digitalAsset?.mimeType ||
                      "application/zip"}
                  </p>
                </div>
              </div>

              {/* Features Checklist */}
              {quickViewProduct.features?.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-mono text-[11px] font-medium uppercase tracking-widest text-ink-muted">
                    Included
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {quickViewProduct.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-ink"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-xs bg-ink text-acid">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tags */}
              {quickViewProduct.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {quickViewProduct.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Sticky Footer Actions */}
              <div className="mt-auto border-t border-rule pt-6 mt-8 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    One-time price
                  </p>
                  <p className="font-mono text-2xl font-bold text-ink">
                    {formatPrice(
                      getEffectivePrice(
                        quickViewProduct.price,
                        quickViewProduct.discountPrice,
                      ),
                    )}
                  </p>
                </div>

                <Link
                  href={`/products/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion"
                >
                  Full Product Page
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
