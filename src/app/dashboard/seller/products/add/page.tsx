"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { apiFetch } from "@/lib/api";
import type { CategorySummary } from "@/types";

const ALLOWED_EXTENSIONS = [
  "zip",
  "fig",
  "pdf",
  "svg",
  "ttf",
  "otf",
  "woff2",
  "pptx",
  "psd",
  "ai",
];
const MAX_FILE_MB = 50;

export default function AddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [previewImages, setPreviewImages] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");
  const [fileType, setFileType] = useState("zip");
  const [fileSize, setFileSize] = useState("");
  const [digitalFile, setDigitalFile] = useState<File | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      try {
        const res = await apiFetch<CategorySummary[]>("/categories");
        if (!cancelled && Array.isArray(res.data)) {
          setCategories(res.data);
          if (res.data[0]?._id) setCategory(res.data[0]._id);
        }
      } catch {
        // Ignore if categories endpoint unavailable
      }
    };
    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setDigitalFile(null);
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error(
        `Unsupported file type ".${ext}". Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
      );
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast.error(`File exceeds the ${MAX_FILE_MB}MB size limit.`);
      e.target.value = "";
      return;
    }

    setDigitalFile(file);
    setFileType(ext);
    setFileSize(String(file.size));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericDiscount = discountPrice ? Number(discountPrice) : undefined;

    if (
      !title.trim() ||
      !category ||
      !shortDescription.trim() ||
      !description.trim() ||
      !thumbnail.trim() ||
      Number.isNaN(numericPrice) ||
      numericPrice < 0
    ) {
      toast.error("Please complete all required fields with valid values.");
      return;
    }

    if (numericDiscount !== undefined && numericDiscount >= numericPrice) {
      toast.error("Discount price must be lower than the regular price.");
      return;
    }

    if (!digitalFile) {
      toast.error("Please attach the downloadable digital product file.");
      return;
    }

    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedPreviews = previewImages
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("name", title.trim());
      formData.append("category", category);
      formData.append("shortDescription", shortDescription.trim());
      formData.append("description", description.trim());
      formData.append("thumbnail", thumbnail.trim());
      formData.append("price", String(numericPrice));
      if (numericDiscount !== undefined) {
        formData.append("discountPrice", String(numericDiscount));
      }
      formData.append("tags", JSON.stringify(parsedTags));
      formData.append("previewImages", JSON.stringify(parsedPreviews));
      formData.append("fileType", fileType);
      formData.append("fileSize", fileSize || String(digitalFile.size));
      formData.append("file", digitalFile);

      const backendUrl = (
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        "https://pixelmart-backend-biez.onrender.com"
      ).replace(/\/$/, "");
      
      const response = await fetch(`${backendUrl}/api/v1/products`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || payload?.success === false) {
        throw new Error(payload?.message || "Could not submit product.");
      }

      toast.success(
        "Product submitted with Pending status! Waiting for Admin approval.",
      );
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to create digital product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      role="seller"
      title="Add Digital Product"
      subtitle="Submit a new digital asset for Admin review. New listings start as Pending."
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-3xl space-y-5 rounded-sm border border-ink bg-surface p-6 shadow-ink-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. FinTrack Next.js SaaS Starter"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Category *
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Short Description *
          </label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="One concise sentence explaining what the buyer gets."
            className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Full Description *
          </label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detail the tech stack, included files, licensing terms, and customization instructions..."
            className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Thumbnail Image URL *
            </label>
            <input
              type="url"
              required
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Preview Image URLs (Comma-separated)
            </label>
            <input
              type="text"
              value={previewImages}
              onChange={(e) => setPreviewImages(e.target.value)}
              placeholder="https://..., https://..."
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Regular Price (USD) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="39"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Discount Price (Optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="29"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Tags (Comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="nextjs, saas, tailwind"
              className="mt-1.5 w-full rounded-xs border border-rule bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        {/* Digital File Upload */}
        <div className="rounded-sm border border-dashed border-ink bg-paper p-5">
          <label className="flex cursor-pointer flex-col items-center gap-2 text-center">
            <UploadCloud className="h-7 w-7 text-vermilion" />
            <span className="font-display text-base font-bold text-ink">
              {digitalFile
                ? `Selected: ${digitalFile.name}`
                : "Upload Private Digital Product File *"}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">
              Allowed: {ALLOWED_EXTENSIONS.join(", ").toUpperCase()} · Max{" "}
              {MAX_FILE_MB}MB · Stored privately in Supabase Storage
            </span>
            <input type="file" onChange={handleFileChange} className="hidden" />
          </label>

          <div className="mt-4 grid gap-4 border-t border-rule pt-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                File Type *
              </label>
              <input
                type="text"
                required
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                className="mt-1 w-full rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs uppercase focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                File Size (Bytes) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="Auto-filled on file select"
                className="mt-1 w-full rounded-xs border border-rule bg-surface px-3 py-2 font-mono text-xs focus:border-ink focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Product for Admin Approval
        </button>
      </form>
    </DashboardShell>
  );
}
