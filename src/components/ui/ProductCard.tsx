"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Eye, Star } from "lucide-react";
import type { CategorySummary, Product, SellerSummary } from "@/types";
import {
  formatFileSize,
  formatPrice,
  getDiscountPercent,
  getEffectivePrice,
  getInitials,
} from "@/lib/utils";

export function getCategoryMeta(product: Product): {
  name: string;
  slug: string;
} {
  if (product.category && typeof product.category === "object") {
    const cat = product.category as CategorySummary;
    return {
      name: cat.name || "Digital Asset",
      slug: cat.slug || "all",
    };
  }
  return { name: "Digital Asset", slug: "all" };
}

export function getSellerMeta(product: Product): {
  name: string;
  storeName: string;
  image?: string;
  isVerified: boolean;
} {
  if (product.seller && typeof product.seller === "object") {
    const seller = product.seller as SellerSummary;
    return {
      name: seller.name || "Independent Creator",
      storeName: seller.storeName || seller.name || "Creator Studio",
      image: seller.image,
      isVerified: Boolean(seller.isVerified),
    };
  }
  return {
    name: "Independent Creator",
    storeName: "Creator Studio",
    isVerified: false,
  };
}

export function getFileExt(fileName?: string): string {
  if (!fileName || !fileName.includes(".")) return "FILE";
  const ext = fileName.split(".").pop()?.trim().toUpperCase();
  return ext ? ext.slice(0, 5) : "FILE";
}

interface ProductCardProps {
  product: Product;
  index: number;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, index, onQuickView }: ProductCardProps) {
  const category = getCategoryMeta(product);
  const seller = getSellerMeta(product);
  const effectivePrice = getEffectivePrice(
    product.price,
    product.discountPrice,
  );
  const discountPercent = getDiscountPercent(
    product.price,
    product.discountPrice,
  );
  const ext = getFileExt(product.digitalAsset?.fileName);
  const fileSize = product.digitalAsset?.fileSize
    ? formatFileSize(product.digitalAsset.fileSize)
    : null;
  const serial = String(index + 1).padStart(2, "0");

  return (
    <article className="hover-lift-ink group flex h-full flex-col overflow-hidden rounded-sm border border-rule bg-surface">
      {/* Top Specimen Frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-rule bg-sand">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
        >
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top-left format stamp */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-xs border border-ink bg-surface/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
            {ext}
            {fileSize ? ` · ${fileSize}` : ""}
          </span>
        </div>

        {/* Top-right discount / featured tag */}
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5">
          {discountPercent !== null && (
            <span className="rounded-xs border border-ink bg-vermilion px-2 py-0.5 font-mono text-[10px] font-bold text-paper">
              -{discountPercent}%
            </span>
          )}
          {product.isFeatured && (
            <span className="rounded-xs border border-ink bg-acid px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
              Pick
            </span>
          )}
        </div>

        {/* Quick Inspect floating bar */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute bottom-3 right-3 flex translate-y-2 items-center gap-1.5 rounded-xs border border-ink bg-ink px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-paper opacity-0 transition-all duration-200 hover:bg-vermilion group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" />
            Quick Peek
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          <span className="truncate">{category.name}</span>
          <span className="shrink-0 text-ink/40">#{serial}</span>
        </div>

        <Link href={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-vermilion">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {product.shortDescription}
        </p>

        {/* Seller + Rating row */}
        <div className="mt-4 flex items-center justify-between gap-2 pt-2">
          <div className="flex min-w-0 items-center gap-2">
            {seller.image ? (
              <Image
                src={seller.image}
                alt={seller.storeName}
                width={22}
                height={22}
                unoptimized
                className="h-5.5 w-5.5 shrink-0 rounded-xs border border-rule object-cover"
              />
            ) : (
              <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-xs bg-sand font-mono text-[9px] font-bold text-ink">
                {getInitials(seller.storeName)}
              </span>
            )}
            <span className="truncate text-xs font-medium text-ink">
              {seller.storeName}
            </span>
            {seller.isVerified && (
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-ink"
                aria-label="Verified Studio"
              />
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-ink">
            <Star className="h-3.5 w-3.5 fill-vermilion text-vermilion" />
            <span>{(product.averageRating || 0).toFixed(1)}</span>
          </div>
        </div>

        {/* Footer price strip */}
        <div className="mt-auto flex items-center justify-between border-t border-rule pt-3.5 mt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-ink">
              {effectivePrice === 0 ? "FREE" : formatPrice(effectivePrice)}
            </span>
            {discountPercent !== null && (
              <span className="font-mono text-xs text-ink-muted line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1 rounded-xs border border-rule bg-paper px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            Inspect
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductIndexRow({
  product,
  index,
  onQuickView,
}: ProductCardProps) {
  const category = getCategoryMeta(product);
  const seller = getSellerMeta(product);
  const effectivePrice = getEffectivePrice(
    product.price,
    product.discountPrice,
  );
  const ext = getFileExt(product.digitalAsset?.fileName);
  const serial = String(index + 1).padStart(2, "0");

  return (
    <div className="group grid grid-cols-1 items-center gap-4 border-b border-rule bg-surface px-4 py-3.5 transition-colors hover:bg-sand/55 sm:grid-cols-12 sm:px-5">
      <div className="flex items-center gap-3.5 sm:col-span-5">
        <span className="hidden w-6 shrink-0 font-mono text-xs text-ink-muted sm:inline">
          {serial}
        </span>
        <div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-xs border border-rule bg-sand">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            unoptimized
            sizes="72px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <Link
            href={`/products/${product.slug}`}
            className="block truncate font-display text-base font-bold text-ink group-hover:text-vermilion"
          >
            {product.title}
          </Link>
          <p className="truncate text-xs text-ink-muted">{seller.storeName}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
        <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
          {category.name}
        </span>
        <span className="rounded-xs border border-rule px-1.5 py-0.5 font-mono text-[10px] uppercase text-ink">
          {ext}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
        <div className="flex items-center gap-1 font-mono text-xs text-ink-muted">
          <Star className="h-3.5 w-3.5 fill-vermilion text-vermilion" />
          <span>{(product.averageRating || 0).toFixed(1)}</span>
        </div>

        <span className="min-w-[60px] text-right font-mono text-sm font-bold text-ink">
          {effectivePrice === 0 ? "FREE" : formatPrice(effectivePrice)}
        </span>

        <div className="flex items-center gap-1.5">
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="rounded-xs border border-rule bg-paper p-1.5 text-ink hover:border-ink hover:bg-ink hover:text-paper"
              aria-label={`Quick peek ${product.title}`}
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          )}
          <Link
            href={`/products/${product.slug}`}
            className="rounded-xs border border-ink bg-ink p-1.5 text-paper hover:bg-vermilion"
            aria-label={`Inspect ${product.title}`}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
