/**
 * Backend contract types — mirrors the FastAPI response shapes documented in
 * docs/FRONTEND_CONTRACT.md. Single source of truth for what the backend
 * returns. When backend payloads change, update THIS file and the UI mappers
 * in src/lib/api/* will keep working.
 */

// ─── Phase 1 — Visual Search ─────────────────────────────────

/** Gemini analysis block. */
export type ApiHuntAnalysis = {
  product_name: string;
  brand: string;
  category: string;
  tags: string[];
};

/** Single shopping result row from Serper, post-processed by backend. */
export type ApiShoppingResult = {
  title: string;
  /** Retailer label, e.g. "Amazon.in", "Flipkart", "Myntra", "AJIO.com". */
  source: string;
  /** Outbound product URL — open in new tab on click. */
  link: string;
  /** Pre-formatted price string with currency symbol, e.g. "₹8,995". May be null. */
  price: string | null;
  /** May be null (Snapdeal, Nykaa Fashion sometimes omit). */
  image_url: string | null;
  /** May be null when retailer doesn't expose ratings. */
  rating: number | null;
  /** May be null. */
  reviews: number | null;
};

/** Full /api/v1/hunt/image response body (HuntResponse in contract). */
export type ApiHuntImageResponse = {
  analysis: ApiHuntAnalysis;
  shopping_results: ApiShoppingResult[];
  retailers_found: string[];
};

// ─── Phase 2 — AI Chat ───────────────────────────────────────

export type ApiChatRole = "user" | "assistant" | "system";

export type ApiChatMessage = {
  role: ApiChatRole;
  content: string;
};

export type ApiAIChatRequest = {
  messages: ApiChatMessage[];
};

// ─── Errors ──────────────────────────────────────────────────

export type ApiErrorBody = {
  detail: string;
};
