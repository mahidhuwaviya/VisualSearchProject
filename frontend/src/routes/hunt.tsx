import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, AlertTriangle, Info, SearchX } from "lucide-react";
import { CaptureFrame } from "@/components/hunt/CaptureFrame";
import { HuntScanning } from "@/components/hunt/HuntScanning";
import { IdentifiedBento } from "@/components/hunt/IdentifiedBento";
import { ResultCard } from "@/components/hunt/ResultCard";
import { RefineBar } from "@/components/hunt/RefineBar";
import { type HuntResponse, type ShoppingResult } from "@/lib/hunt-mock";
import { huntImage, type HuntImageResult } from "@/lib/api/hunt";
import { ApiError } from "@/lib/api-client";
import { toast } from "sonner";

export const Route = createFileRoute("/hunt")({
  head: () => ({
    meta: [
      { title: "The Hunt — VisualHunt" },
      {
        name: "description",
        content:
          "Snap or upload a photo. VisualHunt identifies the product and finds it across Amazon, Flipkart, Myntra and our B2B marketplace.",
      },
      { property: "og:title", content: "The Hunt — Point. Shoot. Find." },
      {
        property: "og:description",
        content:
          "Visual product discovery powered by AI. From photo to checkout in four moves.",
      },
    ],
  }),
  component: HuntPage,
});

function HuntPage() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [sort, setSort] = useState<"Relevance" | "Low to High" | "High to Low">("Relevance");

  // ── Image hunt (primary) ─────────────────────────────────────────────────
  const imageMutation = useMutation<HuntImageResult, Error, { file: File; previewUrl: string }>({
    mutationFn: ({ file, previewUrl }) => huntImage(file, previewUrl),
    onError: (err) => {
      const msg =
        err instanceof ApiError && err.code === "service_unavailable"
          ? "AI quota exhausted. Try again later."
          : err.message || "Hunt failed. Please try again.";
      toast.error(msg);
    },
  });

  const stage: "capture" | "scanning" | "results" =
    imageMutation.isPending ? "scanning" : imageMutation.data ? "results" : "capture";

  const hunt: HuntResponse | null = imageMutation.data?.hunt ?? null;

  // ── Capture handler ──────────────────────────────────────────────────────
  const handleCapture = async (data: File | string) => {
    let file: File;
    let previewUrl: string;

    try {
      if (typeof data === "string") {
        // dataURL from camera snap → convert to File without buffering twice
        const blob = await (await fetch(data)).blob();
        file = new File([blob], "capture.jpg", { type: blob.type || "image/jpeg" });
        previewUrl = data;
      } else {
        file = data;
        previewUrl = URL.createObjectURL(data);
      }
    } catch {
      toast.error("Could not read the captured image. Please try again.");
      return;
    }

    setCapturedImage(previewUrl);
    imageMutation.mutate({ file, previewUrl });
  };

  // ── Filtered and Sorted results ───────────────────────────────────────────
  const filteredResults = useMemo(() => {
    const baseResults: ShoppingResult[] = hunt?.results ?? [];
    if (sort === "Relevance") return baseResults;
    return [...baseResults].sort((a, b) => {
      const priceA = parseFloat(a.price.replace(/[^0-9.]/g, "")) || 0;
      const priceB = parseFloat(b.price.replace(/[^0-9.]/g, "")) || 0;
      return sort === "Low to High" ? priceA - priceB : priceB - priceA;
    });
  }, [hunt, sort]);

  const startOver = () => {
    setCapturedImage(null);
    setSort("Relevance");
    imageMutation.reset();
  };

  const error = imageMutation.error;
  const isQuotaError = error instanceof ApiError && error.code === "service_unavailable";
  const isAuthError = error instanceof ApiError && error.code === "unauthorized";

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      {/* Compact header */}
      <header className="sticky top-0 z-40 vh-glass border-b border-hairline">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-mono text-xs">visualhunt</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="vh-eyebrow hidden sm:inline">[ Flow 02 / The Hunt ]</span>
            {stage !== "capture" && (
              <button
                onClick={startOver}
                className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
              >
                New hunt →
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 py-8 sm:py-14">
        {stage === "capture" && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="text-center mb-8 sm:mb-12">
              <span className="vh-eyebrow">[ Step 01 · Capture ]</span>
              <h1 className="vh-display text-4xl sm:text-6xl mt-4">
                Show us what
                <br />
                <em className="text-muted-foreground">you're hunting.</em>
              </h1>
            </div>

            {/* Error banner (appears above capture frame after a failed attempt) */}
            {error && (
              <div className="mb-6 vh-card border border-destructive/40 p-4 flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
                <div className="flex-1 text-sm">
                  <div className="font-medium">
                    {isAuthError
                      ? "Please sign in to hunt."
                      : isQuotaError
                        ? "We're rate-limited right now."
                        : "Hunt failed."}
                  </div>
                  <div className="text-muted-foreground text-xs mt-0.5">{error.message}</div>
                </div>
                <button
                  onClick={() => imageMutation.reset()}
                  className="text-xs font-mono text-muted-foreground hover:text-foreground"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Usage limit notice */}
            <div className="mb-6 vh-card border border-hairline p-3 flex items-start gap-3">
              <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground leading-relaxed">
                <span className="text-foreground font-medium">No login required to hunt.</span>
                {" "}Each hunt uses a{" "}
                <span className="font-mono text-foreground">Serper</span>
                {" "}search credit (shared pool of{" "}
                <span className="font-mono text-foreground">2,500 lifetime</span> —
                non-renewable) and a{" "}
                <span className="font-mono text-foreground">Gemini</span>
                {" "}image analysis (limit:{" "}
                <span className="font-mono text-foreground">1,500 / day</span>, resets daily).
                Please use image hunts only when you need live visual search.
              </div>
            </div>

            <CaptureFrame onCapture={handleCapture} />
          </motion.section>
        )}

        {stage === "scanning" && capturedImage && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-5xl mx-auto"
          >
            <HuntScanning image={capturedImage} />
          </motion.section>
        )}

        {stage === "results" && hunt && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            <IdentifiedBento hunt={hunt} />

            <RefineBar
              sort={sort}
              onSortChange={setSort}
              resultCount={filteredResults.length}
            />

            {/* This section only renders once the hunt has finished, so an empty
                list means "no results", not "still loading". */}
            {filteredResults.length === 0 ? (
              <div className="vh-card-elevated p-8 sm:p-12 text-center max-w-xl mx-auto">
                <SearchX className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                <h3 className="vh-display text-2xl sm:text-3xl mb-2">No shopping results</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  We identified the product, but no store listings came back for it. Try another
                  photo: closer, well lit, with the brand or label visible.
                </p>
                <button
                  onClick={startOver}
                  className="vh-glass rounded-full px-4 py-2 text-sm hover:bg-surface-elevated transition"
                >
                  New hunt
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredResults.map((item, i) => (
                  <ResultCard key={item.id} item={item} index={i} />
                ))}
              </div>
            )}
          </motion.section>
        )}
      </div>
    </main>
  );
}
