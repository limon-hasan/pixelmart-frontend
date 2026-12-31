"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiFetch, buildQueryString } from "@/lib/api";
import { ProductCard } from "@/components/ui/ProductCard";
import type { CategorySummary, PaginationMeta, Product } from "@/types";

const FILE_TYPES = [
  { value: "", label: "All file types" },
  { value: "zip", label: "ZIP Archive" },
  { value: "fig", label: "Figma (.fig)" },
  { value: "pdf", label: "PDF / E-Book" },
  { value: "svg", label: "SVG / Vector" },
  { value: "ttf", label: "Fonts" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "popular", label: "Best Selling / Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function ExploreProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";
  const urlRating =
    searchParams.get("minRating") || searchParams.get("rating") || "";
  const urlFileType = searchParams.get("fileType") || "";
  const urlSort = searchParams.get("sort") || "newest";
  const urlPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  });
  const [retryTick, setRetryTick] = useState(0);
  const [fetchedKey, setFetchedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const qs = buildQueryString({
    search: urlSearch,
    category: urlCategory,
    minPrice: urlMinPrice,
    maxPrice: urlMaxPrice,
    minRating: urlRating,
    fileType: urlFileType,
    sort: urlSort,
    page: urlPage,
    limit: 6,
  });
  const currentKey = `${qs}#${retryTick}`;
  const isLoading = fetchedKey !== currentKey;

  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      try {
        const res = await apiFetch<CategorySummary[]>("/categories");
        if (!cancelled && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch {
        // Categories dropdown remains optional if unavailable
      }
    };
    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const res = await apiFetch<Product[]>(`/products${qs}`, {
          cache: "no-store",
        });
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setProducts(list);
        setMeta(
          res.meta ?? {
            page: urlPage,
            limit: 6,
            total: list.length,
            totalPages: 1,
          },
        );
        setErrorMsg(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Failed to load marketplace products.",
        );
      } finally {
        if (!cancelled) {
          setFetchedKey(currentKey);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [qs, urlPage, currentKey]);

  const updateUrlParams = useCallback(
    (
      updates: Record<string, string | number | null | undefined>,
      resetPage = true,
    ) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (val === undefined || val === null || val === "") {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      if (resetPage) {
        next.set("page", "1");
      }
      const nextQs = next.toString();
      router.push(nextQs ? `/products?${nextQs}` : "/products");
    },
    [router, searchParams],
  );

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const value = String(formData.get("search") ?? "").trim();
    updateUrlParams({ search: value });
  };

  const handlePriceApply = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateUrlParams({
      minPrice: String(formData.get("minPrice") ?? "").trim(),
      maxPrice: String(formData.get("maxPrice") ?? "").trim(),
    });
  };

  const hasActiveFilters = Boolean(
    urlSearch ||
    urlCategory ||
    urlMinPrice ||
    urlMaxPrice ||
    urlRating ||
    urlFileType,
  );

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header Banner */}
      <section className="bg-editorial-grid border-b border-rule">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
            Marketplace Catalog
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink">
                Explore Digital Products
              </h1>
              <p className="mt-1.5 text-sm text-ink-muted">
                Filter approved templates, UI systems, fonts, and codebases by
                category, price, rating, and file type.
              </p>
            </div>

            <form
              key={urlSearch}
              onSubmit={handleSearchSubmit}
              className="shadow-ink-sm flex w-full max-w-md items-center gap-2 rounded-xs border border-ink bg-surface p-1.5"
            >
              <div className="flex flex-1 items-center gap-2 pl-2">
                <Search className="h-4 w-4 text-ink-muted" />
                <input
                  type="text"
                  name="search"
                  defaultValue={urlSearch}
                  placeholder="Search title, tag, or description..."
                  className="w-full bg-transparent py-1.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
                />
                {urlSearch && (
                  <button
                    type="button"
                    onClick={() => updateUrlParams({ search: "" })}
                    aria-label="Clear search"
                    className="text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar Filters */}
          <aside className="space-y-5 lg:col-span-3">
            <div className="rounded-sm border border-ink bg-surface p-5 shadow-ink-sm">
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-vermilion" />
                  Filters
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => router.push("/products")}
                    className="font-mono text-[11px] font-semibold text-vermilion hover:underline"
                  >
                    Reset all
                  </button>
                )}
              </div>

              {/* Category */}
              <div className="mt-4">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Category
                </label>
                <select
                  value={urlCategory}
                  onChange={(e) =>
                    updateUrlParams({ category: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <form
                key={`${urlMinPrice}-${urlMaxPrice}`}
                onSubmit={handlePriceApply}
                className="mt-5"
              >
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Price Range (USD)
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    min="0"
                    defaultValue={urlMinPrice}
                    placeholder="Min $"
                    className="w-full rounded-xs border border-rule bg-paper px-2.5 py-2 text-sm focus:border-ink focus:outline-none"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    min="0"
                    defaultValue={urlMaxPrice}
                    placeholder="Max $"
                    className="w-full rounded-xs border border-rule bg-paper px-2.5 py-2 text-sm focus:border-ink focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full rounded-xs border border-rule bg-paper py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink hover:border-ink hover:bg-sand"
                >
                  Apply Price
                </button>
              </form>

              {/* Rating */}
              <div className="mt-5">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Minimum Rating
                </label>
                <select
                  value={urlRating}
                  onChange={(e) =>
                    updateUrlParams({ minRating: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5★ &amp; above</option>
                  <option value="4">4.0★ &amp; above</option>
                  <option value="3">3.0★ &amp; above</option>
                </select>
              </div>

              {/* File Type */}
              <div className="mt-5">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  File Type
                </label>
                <select
                  value={urlFileType}
                  onChange={(e) =>
                    updateUrlParams({ fileType: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {FILE_TYPES.map((ft) => (
                    <option key={ft.value || "all"} value={ft.value}>
                      {ft.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Product Results */}
          <div className="lg:col-span-9">
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-rule bg-surface px-4 py-3">
              <p className="font-mono text-xs text-ink-muted">
                Showing{" "}
                <span className="font-bold text-ink">{products.length}</span> of{" "}
                <span className="font-bold text-ink">{meta.total}</span>{" "}
                approved products
                {urlSearch ? ` for "${urlSearch}"` : ""}
              </p>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Sort:
                </span>
                <select
                  value={urlSort}
                  onChange={(e) => updateUrlParams({ sort: e.target.value })}
                  className="rounded-xs border border-rule bg-paper px-3 py-1.5 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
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
            ) : errorMsg ? (
              <div className="rounded-sm border border-ink bg-surface p-10 text-center shadow-ink-sm">
                <p className="font-display text-xl font-bold text-ink">
                  Could not load products
                </p>
                <p className="mt-1 text-sm text-ink-muted">{errorMsg}</p>
                <button
                  type="button"
                  onClick={() => setRetryTick((t) => t + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper hover:bg-vermilion"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-sm border border-dashed border-ink/40 bg-surface px-6 py-16 text-center">
                <p className="font-display text-2xl font-bold text-ink">
                  No matching digital products found
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Try broadening your search keywords or clearing one of your
                  active filters.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/products")}
                  className="mt-5 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      index={(meta.page - 1) * meta.limit + index}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
                  <p className="font-mono text-xs text-ink-muted">
                    Page <span className="font-bold text-ink">{meta.page}</span>{" "}
                    of{" "}
                    <span className="font-bold text-ink">
                      {Math.max(1, meta.totalPages)}
                    </span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={meta.page <= 1}
                      onClick={() =>
                        updateUrlParams({ page: meta.page - 1 }, false)
                      }
                      className="inline-flex items-center gap-1 rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>

                    {Array.from(
                      { length: Math.max(1, meta.totalPages) },
                      (_, i) => i + 1,
                    ).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() =>
                          updateUrlParams({ page: pageNum }, false)
                        }
                        className={`h-9 min-w-9 rounded-xs border px-2 font-mono text-xs font-semibold ${
                          pageNum === meta.page
                            ? "border-ink bg-ink text-acid"
                            : "border-rule bg-surface text-ink hover:border-ink"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={meta.page >= meta.totalPages}
                      onClick={() =>
                        updateUrlParams({ page: meta.page + 1 }, false)
                      }
                      className="inline-flex items-center gap-1 rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs font-medium text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ExploreProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <ExploreProductsContent />
    </Suspense>
  );
}
