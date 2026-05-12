import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — VisualHunt" },
      { name: "description", content: "VisualHunt is a visual discovery layer over the open shopping web." },
      { property: "og:title", content: "About — VisualHunt" },
      { property: "og:description", content: "Visual discovery, B2B marketplace, and an AI assistant in one." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Nav />
      <section className="pt-32 pb-24 px-4 sm:px-8 max-w-3xl mx-auto">
        <span className="vh-eyebrow">[ About ]</span>
        <h1 className="vh-display text-5xl mt-3 mb-6">
          A visual layer over <em className="text-muted-foreground">the open shopping web.</em>
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed mb-4">
          VisualHunt turns any photo into a comparison-shop. Snap a product, and we identify it,
          surface live listings across Amazon, Flipkart, Myntra and our verified B2B marketplace,
          and let an assistant negotiate on your behalf.
        </p>
        <p className="text-base text-muted-foreground leading-relaxed mb-10">
          We're a small team obsessed with the moment between "I want that" and "it's mine".
        </p>
        <Link to="/" className="text-sm underline">← Back home</Link>
      </section>
      <Footer />
    </main>
  );
}
