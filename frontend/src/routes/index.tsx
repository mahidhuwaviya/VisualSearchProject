import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { LogoMarquee } from "@/components/site/LogoMarquee";
import { HuntFlow } from "@/components/site/HuntFlow";
import { Masonry } from "@/components/site/Masonry";
import { Assistant } from "@/components/site/Assistant";
import { CTA } from "@/components/site/CTA";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VisualHunt — Point. Shoot. Find anything." },
      {
        name: "description",
        content:
          "VisualHunt turns a single photo into a verified shopping trail across Amazon, Flipkart and Myntra.",
      },
      { property: "og:title", content: "VisualHunt — Visual Discovery & Assistant" },
      {
        property: "og:description",
        content: "A visual discovery layer over the open shopping web.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <Nav />
      <Hero />
      <LogoMarquee />
      <HuntFlow />
      <Masonry />
      <Assistant />
      <CTA />
      <Footer />
    </main>
  );
}
