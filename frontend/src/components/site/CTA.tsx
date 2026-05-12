import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export function CTA() {
  return (
    <section className="relative py-28 sm:py-40 border-t border-hairline overflow-hidden">
      <div
        className="absolute inset-0 opacity-60"
        style={{ background: "var(--gradient-radial-accent)" }}
        aria-hidden
      />
      <div className="vh-noise" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8 text-center">
        <span className="vh-eyebrow">[ One-click hunt ]</span>
        <h2 className="vh-display text-6xl sm:text-9xl mt-6 max-w-5xl mx-auto">
          See it.<br />
          <em className="text-muted-foreground">Hunt it.</em>
        </h2>
        <p className="mt-8 max-w-md mx-auto text-muted-foreground">
          Free to try. No card. Ten hunts a minute, on the house.
        </p>
        <div className="mt-12 flex justify-center">
          <Button asChild size="lg" className="h-14 rounded-full px-8 bg-foreground text-background hover:bg-foreground/90 text-base group">
            <Link to="/hunt">
              Open VisualHunt
              <ArrowUpRight className="ml-1 h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
