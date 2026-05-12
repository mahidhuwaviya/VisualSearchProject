/**
 * UI-level types for the Hunt flow.
 *
 * Mock data constants (MOCK_HUNT, grid images, etc.) have been removed —
 * all results now come from the real backend at POST /api/v1/hunt/image.
 * The `Listing` type bridge from marketplace-mock.ts is likewise live.
 *
 * These types are kept here (rather than api-types.ts) because they
 * describe the *UI shape* after the mapper in src/lib/api/hunt.ts
 * transforms the raw ApiShoppingResult. If you refactor the mapper,
 * update both files together.
 */

// ── UI-level shopping result (mapped from ApiShoppingResult) ─────────────────

export type ShoppingResult = {
  id: string;
  /** Raw retailer label from the backend (e.g. "Superkicks", "NIKE India"). */
  source: string;
  title: string;
  price: string;
  originalPrice?: string;
  rating: number;
  reviews: number;
  shipping: string;
  image: string;
  ratio: "aspect-square" | "aspect-[3/4]" | "aspect-[4/3]" | "aspect-[4/5]" | "aspect-[5/4]";
  inStock: boolean;
  /** Outbound retailer URL — opened in a new tab on click. */
  url?: string;
};

// ── UI-level hunt response (assembled by src/lib/api/hunt.ts) ────────────────

export type HuntResponse = {
  queryImage: string;
  identified: {
    brand: string;
    model: string;
    category: string;
    colorway: string;
  };
  attributes: { label: string; value: string }[];
  description: string;
  results: ShoppingResult[];
};

// Source filter chips removed — all Serper links are Google Shopping proxy URLs,
// so bucketing by retailer name is not meaningful. Filtering is price-sort only.
