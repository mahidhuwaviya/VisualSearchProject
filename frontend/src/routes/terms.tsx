import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — VisualHunt" },
      { name: "description", content: "Terms of service for VisualHunt." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Nav />
      <section className="pt-32 pb-24 px-4 sm:px-8 max-w-3xl mx-auto">
        <span className="vh-eyebrow">[ Terms ]</span>
        <h1 className="vh-display text-5xl mt-3 mb-6">Terms of service</h1>
        <p className="text-base text-muted-foreground leading-relaxed mb-4">
          By using VisualHunt you agree to these terms. The service is provided as-is, in beta.
          Listings posted by verified sellers are subject to their own terms — we facilitate
          the connection but are not party to the transaction.
        </p>
        <p className="text-base text-muted-foreground leading-relaxed mb-10">
          We reserve the right to remove any listing that violates our seller policy or
          intellectual property rights of others.
        </p>
        <Link to="/" className="text-sm underline">← Back home</Link>
      </section>
      <Footer />
    </main>
  );
}
