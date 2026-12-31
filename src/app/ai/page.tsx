"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ApiError, apiFetch } from "@/lib/api";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

interface AiRecommendationPayload {
  summary?: string;
  explanation?: string;
  reasoning?: string;
  message?: string;
  recommendations?: Product[];
  products?: Product[];
}

const SAMPLE_PROMPTS = [
  "I need a Next.js SaaS starter kit with auth and pricing pages",
  "Suggest a clean Figma design system and analytics dashboard kit",
  "Recommend a modern variable sans-serif font for a fintech UI",
  "Affordable digital assets under $35 for a developer portfolio",
];

async function queryAiRecommendations(query: string) {
  const endpoints = [
    "/ai/recommend",
    "/ai/recommendations",
    "/ai/search",
    "/ai",
  ];
  let lastErr: unknown = null;

  for (const endpoint of endpoints) {
    try {
      return await apiFetch<AiRecommendationPayload | Product[]>(endpoint, {
        method: "POST",
        body: JSON.stringify({ query, prompt: query }),
      });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        lastErr = err;
        continue;
      }
      throw err;
    }
  }
  throw lastErr ?? new Error("AI recommendation service is unavailable.");
}

function AiFinderContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const runRecommendation = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      toast.error("Describe what kind of digital product you need.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);
    try {
      const res = await queryAiRecommendations(trimmed);
      const data = res.data;

      if (Array.isArray(data)) {
        setProducts(data);
        setSummary(
          res.message || "Here are the closest matching assets from PixelMart.",
        );
      } else if (data && typeof data === "object") {
        const list = Array.isArray(data.recommendations)
          ? data.recommendations
          : Array.isArray(data.products)
            ? data.products
            : [];
        setProducts(list);
        setSummary(
          data.summary ||
            data.explanation ||
            data.reasoning ||
            data.message ||
            res.message ||
            "Matched digital products based on your brief.",
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI assistant could not process your request right now.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runRecommendation(query);
  };

  return (
    <div className="min-h-[80vh] bg-paper text-ink">
      <section className="bg-editorial-grid border-b border-rule">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-xs border border-ink bg-acid px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-[2px_2px_0px_#111110]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Product Recommendation Engine
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Tell us what you&apos;re building.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Describe your tech stack, aesthetic, or budget. Our Gemini-powered
            backend matches live approved PixelMart products to your exact
            requirements.
          </p>

          <form
            onSubmit={handleSubmit}
            className="shadow-ink mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-sm border border-ink bg-surface p-2 sm:flex-row"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Next.js 15 SaaS boilerplate with Stripe and dashboard UI..."
              className="flex-1 bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xs border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-vermilion disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Recommend
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(sample);
                  void runRecommendation(sample);
                }}
                className="rounded-xs border border-rule bg-surface px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-ink hover:bg-acid hover:text-ink"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading && (
          <div className="rounded-sm border border-ink bg-surface p-10 text-center shadow-ink-sm">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-vermilion" />
            <p className="mt-3 font-mono text-xs uppercase tracking-widest text-ink-muted">
              Analyzing catalog and ranking matches...
            </p>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="rounded-sm border border-vermilion bg-vermilion/10 p-6 text-center">
            <p className="font-display text-lg font-bold text-vermilion-dark">
              Recommendation Error
            </p>
            <p className="mt-1 text-sm text-ink">{errorMsg}</p>
          </div>
        )}

        {!loading && !errorMsg && hasSearched && (
          <div className="space-y-8">
            {summary && (
              <div className="rounded-sm border border-ink bg-surface p-6 shadow-ink-sm">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-vermilion">
                  AI Recommendation Summary
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {summary}
                </p>
              </div>
            )}

            {products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product, idx) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    index={idx}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-sm border border-dashed border-rule bg-surface p-10 text-center text-sm text-ink-muted">
                No exact products matched that prompt. Try mentioning a broader
                category like &ldquo;dashboard&rdquo;, &ldquo;UI kit&rdquo;, or
                &ldquo;font&rdquo;.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AiFinderPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-paper" />}>
      <AiFinderContent />
    </Suspense>
  );
}
