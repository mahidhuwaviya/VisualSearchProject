import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — VisualHunt" },
      { name: "description", content: "How VisualHunt handles your data, photos and account information." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Nav />
      <section className="pt-32 pb-24 px-4 sm:px-8 max-w-3xl mx-auto prose prose-invert">
        <span className="vh-eyebrow">[ Privacy ]</span>
        <h1 className="vh-display text-5xl mt-3 mb-6">Privacy policy</h1>
        <p className="text-sm text-muted-foreground">Last updated: 2026-04-01</p>

        <h2 className="vh-display text-2xl mt-10 mb-3">What we collect</h2>
        <p className="text-base text-muted-foreground leading-relaxed">
          Account email, the photos you submit to The Hunt, and basic usage analytics
          (which pages you visit and which searches return results).
        </p>

        <h2 className="vh-display text-2xl mt-8 mb-3">How we use it</h2>
        <p className="text-base text-muted-foreground leading-relaxed">
          Photos are sent to our visual identification model and discarded after the search
          completes. We never sell your data or share your photos with third parties.
        </p>

        <h2 className="vh-display text-2xl mt-8 mb-3">Cookies</h2>
        <p className="text-base text-muted-foreground leading-relaxed">
          We use a single first-party cookie to keep you signed in. No tracking pixels.
        </p>

        <p className="mt-10">
          <Link to="/" className="text-sm underline">← Back home</Link>
        </p>
      </section>
      <Footer />
    </main>
  );
}
