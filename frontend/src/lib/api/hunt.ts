import { api } from "@/lib/api-client";
import {
  type ApiHuntImageResponse,
  type ApiShoppingResult,
} from "@/lib/api-types";
import type { HuntResponse, ShoppingResult } from "@/lib/hunt-mock";

const RATIOS: ShoppingResult["ratio"][] = [
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[4/3]",
  "aspect-[4/5]",
  "aspect-[5/4]",
];


/** Map an API row into the UI ShoppingResult shape used by ResultCard. */
function mapResult(r: ApiShoppingResult, i: number): ShoppingResult {
  return {
    id: `${i}-${r.link}`,
    source: r.source || "Unknown",  // real retailer name from Serper
    title: r.title,
    price: r.price ?? "—",
    rating: r.rating ?? 0,
    reviews: r.reviews ?? 0,
    shipping: r.source, // surface the real retailer label since we bucket the source
    image: r.image_url ?? "/placeholder.svg",
    ratio: RATIOS[i % RATIOS.length],
    inStock: true,
    // outbound product URL — wired through ResultCard to open in a new tab
    url: r.link,
  };
}

export type HuntImageResult = {
  hunt: HuntResponse;
  /** Raw backend payload, for debugging. */
  raw: ApiHuntImageResponse;
};

/**
 * POST a captured image to /api/v1/hunt/image as multipart/form-data.
 * Uses FormData with the original File so the browser streams it — no
 * full in-memory base64 buffering.
 */
export async function huntImage(
  file: File,
  capturedPreviewUrl: string,
): Promise<HuntImageResult> {
  // Per contract: field name is "file" (not "image"), browser sets multipart boundary.
  const form = new FormData();
  form.append("file", file, file.name || "capture.jpg");

  let res;
  try {
    res = await api.post<ApiHuntImageResponse>("/api/v1/hunt/image", form);
  } catch (err) {
    // Re-throw so useMutation in hunt.tsx can surface a user-friendly error.
    throw err instanceof Error
      ? err
      : new Error("Image upload failed. Please check your connection and try again.");
  }

  const data = res.data;

  const hunt: HuntResponse = {
    queryImage: capturedPreviewUrl,
    identified: {
      brand: data.analysis.brand,
      model: data.analysis.product_name,
      category: data.analysis.category,
      colorway: data.analysis.tags.slice(0, 3).join(" · ") || "—",
    },
    attributes: data.analysis.tags.slice(0, 6).map((t) => ({
      label: t.charAt(0).toUpperCase() + t.slice(1),
      value: "Yes",
    })),
    description: `${data.analysis.brand} ${data.analysis.product_name} — found across ${data.retailers_found.length} retailers.`,
    results: data.shopping_results.map(mapResult),
  };

  return { hunt, raw: data };
}

/**
 * POST /api/v1/hunt/text — text-based product search / refinement.
 * Returns a mapped array of ShoppingResult for direct display in the results grid.
 * Used by RefineBar when the user submits a text query.
 */
export async function huntText(query: string): Promise<ShoppingResult[]> {
  if (!query.trim()) return [];

  let res;
  try {
    res = await api.post<ApiShoppingResult[]>("/api/v1/hunt/text", {
      query: query.trim(),
      country: "in",
    });
  } catch (err) {
    throw err instanceof Error
      ? err
      : new Error("Text search failed. Please try again.");
  }

  return res.data.map(mapResult);
}
