import { MarketplaceShowcase } from "@/components/home/MarketplaceShowcase";
import { HomeExtraSections } from "@/components/home/HomeExtraSections";
import type { ApiResponse, Product } from "@/types";

export const dynamic = "force-dynamic";

async function getInitialCatalog(): Promise<{
  products: Product[];
  total: number;
}> {
  const backendUrl = (
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    "https://pixelmart-backend-biez.onrender.com"
  ).replace(/\/$/, "");

  try {
    const response = await fetch(`${backendUrl}/api/v1/products?limit=24`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return { products: [], total: 0 };
    }

    const payload = (await response.json()) as ApiResponse<Product[]>;
    if (!payload.success || !Array.isArray(payload.data)) {
      return { products: [], total: 0 };
    }

    return {
      products: payload.data,
      total: payload.meta?.total ?? payload.data.length,
    };
  } catch {
    return { products: [], total: 0 };
  }
}

export default async function HomePage() {
  const { products, total } = await getInitialCatalog();

  return (
    <>
      <MarketplaceShowcase initialProducts={products} initialTotal={total} />
      <HomeExtraSections products={products} />
    </>
  );
}
