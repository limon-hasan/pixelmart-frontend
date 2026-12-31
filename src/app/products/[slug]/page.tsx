"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Edit3,
  ExternalLink,
  FileArchive,
  Heart,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { useCart } from "@/components/providers/CartProvider";
import {
  formatFileSize,
  formatPrice,
  getDiscountPercent,
  getEffectivePrice,
  getInitials,
} from "@/lib/utils";
import {
  getCategoryMeta,
  getFileExt,
  getSellerMeta,
} from "@/components/ui/ProductCard";
import type { Product } from "@/types";

interface ProductReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer?: {
    _id: string;
    name: string;
    image?: string;
  };
  user?: {
    _id: string;
    name: string;
    image?: string;
  };
}

export default function ProductDetailsPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { addToCart, isInCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [activeImage, setActiveImage] = useState<string>("");
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [notFoundErr, setNotFoundErr] = useState(false);

  // Create review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Edit own review state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [wishlisting, setWishlisting] = useState(false);

  const currentKey = `${slug || ""}#${reloadTick}`;
  const isLoading = loadedKey !== currentKey;

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    const run = async () => {
      try {
        const res = await apiFetch<
          Product | { product: Product; reviews?: ProductReview[] }
        >(`/products/${encodeURIComponent(slug)}`, { cache: "no-store" });

        if (cancelled) return;

        const raw = res.data;
        const resolvedProduct =
          raw && typeof raw === "object" && "product" in raw
            ? (raw as { product: Product }).product
            : (raw as Product);

        if (!resolvedProduct || !resolvedProduct._id) {
          setNotFoundErr(true);
          return;
        }

        setNotFoundErr(false);
        setProduct(resolvedProduct);
        setActiveImage(resolvedProduct.thumbnail);

        if (
          raw &&
          typeof raw === "object" &&
          "reviews" in raw &&
          Array.isArray(raw.reviews)
        ) {
          setReviews(raw.reviews);
        } else {
          try {
            const revRes = await apiFetch<ProductReview[]>(
              `/reviews/product/${resolvedProduct._id}`,
              { cache: "no-store" },
            );
            if (!cancelled && Array.isArray(revRes.data)) {
              setReviews(revRes.data);
            }
          } catch {
            if (!cancelled) setReviews([]);
          }
        }
      } catch {
        if (!cancelled) setNotFoundErr(true);
      } finally {
        if (!cancelled) setLoadedKey(currentKey);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [slug, currentKey]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="aspect-[16/10] animate-pulse rounded-sm border border-rule bg-sand lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-4 w-1/3 animate-pulse bg-sand" />
            <div className="h-9 w-5/6 animate-pulse bg-sand" />
            <div className="h-24 w-full animate-pulse bg-sand" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundErr || !product) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-paper px-4">
        <div className="max-w-md rounded-sm border border-ink bg-surface p-8 text-center shadow-ink">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-vermilion">
            Asset Unavailable
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-ink">
            Product not found
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            This digital product may have been removed or is not publicly
            listed.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategoryMeta(product);
  const seller = getSellerMeta(product);
  const sellerId =
    typeof product.seller === "object" ? product.seller._id : product.seller;
  const effectivePrice = getEffectivePrice(
    product.price,
    product.discountPrice,
  );
  const discountPercent = getDiscountPercent(
    product.price,
    product.discountPrice,
  );
  const gallery = Array.from(
    new Set(
      [product.thumbnail, ...(product.previewImages || [])].filter(Boolean),
    ),
  );
  const inCart = isInCart(product._id);
  const isOwnProduct = Boolean(user && sellerId && user._id === sellerId);
  const isWishlisted = Boolean(user?.wishlist?.includes(product._id));

  const requireAuth = (targetPath: string) => {
    if (!user) {
      toast.info("Please login to purchase digital products.");
      router.push(`/login?redirect=${encodeURIComponent(targetPath)}`);
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!requireAuth(`/products/${product.slug}`)) return;
    if (isOwnProduct) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    if (inCart) {
      router.push("/checkout");
      return;
    }
    addToCart(product);
  };

  const handleBuyNow = () => {
    if (!requireAuth(`/products/${product.slug}`)) return;
    if (isOwnProduct) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    if (!inCart) addToCart(product);
    router.push("/checkout");
  };

  const handleWishlistToggle = async () => {
    if (!requireAuth(`/products/${product.slug}`)) return;
    setWishlisting(true);
    try {
      await apiFetch(`/users/wishlist/${product._id}`, {
        method: isWishlisted ? "DELETE" : "POST",
      });
      await refreshUser();
      toast.success(
        isWishlisted ? "Removed from wishlist" : "Saved to wishlist",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update wishlist.",
      );
    } finally {
      setWishlisting(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth(`/products/${product.slug}`)) return;
    if (!comment.trim()) {
      toast.error("Please write a short review comment.");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: product._id,
          product: product._id,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Review submitted!");
      setComment("");
      setRating(5);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Only verified purchasers can review this product.",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const startEditReview = (rev: ProductReview) => {
    setEditingId(rev._id);
    setEditRating(rev.rating);
    setEditComment(rev.comment);
  };

  const handleSaveEdit = async (reviewId: string) => {
    if (!editComment.trim()) {
      toast.error("Review comment cannot be empty.");
      return;
    }
    setSavingEdit(true);
    try {
      await apiFetch(`/reviews/${reviewId}`, {
        method: "PATCH",
        body: JSON.stringify({
          rating: editRating,
          comment: editComment.trim(),
        }),
      });
      toast.success("Review updated!");
      setEditingId(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update review.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await apiFetch(`/reviews/${reviewId}`, { method: "DELETE" });
      toast.success("Review deleted");
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review.",
      );
    }
  };

  return (
    <div className="bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Explore Products
        </Link>

        {/* Top Product Split */}
        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Left: Media Gallery + Description */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-sm border border-ink bg-surface shadow-ink">
              <div className="relative aspect-[16/10] w-full bg-sand">
                <Image
                  src={activeImage || product.thumbnail}
                  alt={product.title}
                  fill
                  unoptimized
                  priority
                  className="object-cover"
                />
                {discountPercent !== null && (
                  <span className="absolute right-4 top-4 rounded-xs border border-ink bg-vermilion px-2.5 py-1 font-mono text-xs font-bold text-paper">
                    SAVE {discountPercent}%
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-rule bg-paper p-3">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xs border-2 ${
                        activeImage === imgUrl
                          ? "border-vermilion"
                          : "border-rule"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`Preview ${idx + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Full Description */}
            <div className="rounded-sm border border-rule bg-surface p-6">
              <h2 className="font-display text-2xl font-bold text-ink">
                Overview &amp; Technical Details
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                {product.description || product.shortDescription}
              </p>

              {product.features?.length > 0 && (
                <div className="mt-6 border-t border-rule pt-5">
                  <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
                    What&apos;s Included
                  </h3>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {product.features.map((feat) => (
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

              {product.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-rule pt-5">
                  {product.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/products?search=${encodeURIComponent(tag)}`}
                      className="rounded-xs border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] text-ink-muted hover:border-ink hover:text-ink"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Purchase Box */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 space-y-5 rounded-sm border border-ink bg-surface p-6 shadow-ink">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-xs border border-ink bg-acid px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                  {category.name}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-ink">
                  <Star className="h-3.5 w-3.5 fill-vermilion text-vermilion" />
                  {(product.averageRating || 0).toFixed(1)} ({reviews.length}{" "}
                  reviews)
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink">
                  {product.title}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {product.shortDescription}
                </p>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 border-y border-rule py-4">
                <span className="font-mono text-4xl font-extrabold text-ink">
                  {effectivePrice === 0 ? "FREE" : formatPrice(effectivePrice)}
                </span>
                {discountPercent !== null && (
                  <span className="font-mono text-base text-ink-muted line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
                <span className="ml-auto font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  {product.licenseType} license
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-vermilion px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-paper shadow-ink-sm transition-transform hover:-translate-y-0.5 hover:bg-vermilion-dark"
                >
                  <Zap className="h-4 w-4" />
                  Buy Now
                </button>

                <div className="grid grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="col-span-4 flex items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-ink/90"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {inCart ? "In Cart — Go to Checkout" : "Add to Cart"}
                  </button>
                  <button
                    type="button"
                    disabled={wishlisting}
                    onClick={() => void handleWishlistToggle()}
                    aria-label="Toggle wishlist"
                    className={`col-span-1 flex items-center justify-center rounded-xs border ${
                      isWishlisted
                        ? "border-vermilion bg-vermilion/10 text-vermilion"
                        : "border-rule bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`}
                    />
                  </button>
                </div>

                {product.liveDemoUrl && (
                  <a
                    href={product.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xs border border-rule bg-paper px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink"
                  >
                    Live Preview
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {/* File Metadata */}
              <div className="space-y-2.5 rounded-xs border border-rule bg-paper p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-ink-muted">
                    <FileArchive className="h-4 w-4 text-vermilion" />
                    File Format
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    {getFileExt(product.digitalAsset?.fileName)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">File Size</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatFileSize(product.digitalAsset?.fileSize || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Last Updated</span>
                  <span className="font-mono font-semibold text-ink">
                    {new Date(
                      product.updatedAt || product.createdAt,
                    ).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 border-t border-rule pt-2.5 text-[11px] text-ink-muted">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-ink" />
                  Instant private download unlocked after Stripe checkout.
                </div>
              </div>

              {/* Seller Card */}
              <div className="flex items-center justify-between gap-3 border-t border-rule pt-4">
                <div className="flex items-center gap-3">
                  {seller.image ? (
                    <Image
                      src={seller.image}
                      alt={seller.storeName}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-10 w-10 rounded-xs border border-rule object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-xs bg-ink font-mono text-xs font-bold text-acid">
                      {getInitials(seller.storeName)}
                    </span>
                  )}
                  <div>
                    <p className="flex items-center gap-1 text-sm font-bold text-ink">
                      {seller.storeName}
                      {seller.isVerified && (
                        <BadgeCheck className="h-4 w-4 text-vermilion" />
                      )}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      Creator: {seller.name}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/products?search=${encodeURIComponent(seller.storeName)}`}
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink underline decoration-vermilion underline-offset-4 hover:text-vermilion"
                >
                  More Assets
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Reviews Section */}
        <section className="mt-14 border-t border-rule pt-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-vermilion">
                Verified Customer Reviews
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-ink">
                Share your experience
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Buyers who purchased this product can leave one verified review.
              </p>

              {!isOwnProduct ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-5 space-y-4 rounded-sm border border-ink bg-surface p-5 shadow-ink-sm"
                >
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Rating
                    </label>
                    <div className="mt-2 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating
                                ? "fill-vermilion text-vermilion"
                                : "text-rule"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Your Review
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How was the code quality, documentation, and asset structure?"
                      className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="inline-flex items-center gap-2 rounded-xs border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-vermilion disabled:opacity-60"
                  >
                    {submittingReview && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Submit Review
                  </button>
                </form>
              ) : (
                <div className="mt-4 rounded-sm border border-rule bg-surface p-4 text-xs text-ink-muted">
                  Sellers cannot review their own products.
                </div>
              )}
            </div>

            <div className="space-y-4 lg:col-span-7">
              {reviews.length === 0 ? (
                <div className="rounded-sm border border-dashed border-rule bg-surface p-10 text-center text-sm text-ink-muted">
                  No verified reviews yet for this product.
                </div>
              ) : (
                reviews.map((rev) => {
                  const reviewer = rev.buyer || rev.user;
                  const isOwner = Boolean(user && reviewer?._id === user._id);
                  const canDelete = Boolean(isOwner || user?.role === "admin");
                  const isEditing = editingId === rev._id;

                  return (
                    <div
                      key={rev._id}
                      className="rounded-sm border border-rule bg-surface p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-ink">
                            {reviewer?.name || "Verified Buyer"}
                          </p>
                          <div className="mt-1 flex items-center gap-1">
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
                            <span className="ml-2 font-mono text-[10px] text-ink-muted">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {(isOwner || canDelete) && !isEditing && (
                          <div className="flex items-center gap-1.5">
                            {isOwner && (
                              <button
                                type="button"
                                onClick={() => startEditReview(rev)}
                                aria-label="Edit review"
                                className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-ink hover:text-ink"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteReview(rev._id)}
                                aria-label="Delete review"
                                className="rounded-xs border border-rule p-1.5 text-ink-muted hover:border-vermilion hover:text-vermilion"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-3 border-t border-rule pt-3">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setEditRating(star)}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    star <= editRating
                                      ? "fill-vermilion text-vermilion"
                                      : "text-rule"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            className="w-full rounded-xs border border-rule bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={savingEdit}
                              onClick={() => void handleSaveEdit(rev._id)}
                              className="inline-flex items-center gap-1.5 rounded-xs border border-ink bg-ink px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-paper hover:bg-vermilion disabled:opacity-60"
                            >
                              {savingEdit ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 rounded-xs border border-rule px-3 py-1.5 font-mono text-[11px] uppercase text-ink-muted hover:border-ink hover:text-ink"
                            >
                              <X className="h-3 w-3" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
