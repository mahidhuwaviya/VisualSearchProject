import { motion } from "framer-motion";
import { ArrowUpRight, Camera, Upload } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hunt-hero.jpg";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="absolute inset-0 vh-grid-bg opacity-40" aria-hidden />
      <div
        className="absolute inset-x-0 top-0 h-[600px] pointer-events-none"
        style={{ background: "var(--gradient-radial-accent)" }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          {/* Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-3"
            >
              <span className="vh-eyebrow">[ VH-001 / Visual Discovery ]</span>
              <span className="h-px w-12 bg-hairline" />
              <span className="vh-eyebrow">Live</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.05 }}
              className="vh-display mt-6 text-[clamp(2.75rem,8vw,7rem)]"
            >
              Point.<br />
              <span className="italic text-muted-foreground">Shoot.</span><br />
              Find anything.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed"
            >
              VisualHunt turns a single photo into a verified shopping trail —
              across Amazon, Flipkart and Myntra — and a B2B marketplace for
              the things they don't sell.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row gap-3"
            >
              <Button asChild size="lg" className="h-14 rounded-full px-7 bg-foreground text-background hover:bg-foreground/90 text-base">
                <Link to="/hunt">
                  <Camera className="mr-2 h-4 w-4" />
                  Open camera
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 rounded-full px-7 border-hairline bg-transparent hover:bg-surface text-base">
                <Link to="/hunt">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload an image
                </Link>
              </Button>
            </motion.div>

            <div className="mt-12 flex items-center gap-6 text-xs text-muted-foreground font-mono">
              <span>10 hunts / min · free</span>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
              <span>JPEG · PNG · WebP up to 10MB</span>
            </div>
          </div>

          {/* Hero card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="vh-card-elevated relative overflow-hidden aspect-[4/5]">
              <img
                src={heroImg}
                alt="Premium sneaker captured for visual search"
                className="absolute inset-0 h-full w-full object-cover"
                width={1024}
                height={1280}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

              {/* HUD overlay */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                <div className="vh-glass rounded-full px-3 py-1.5 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inset-0 rounded-full bg-accent animate-ping opacity-75" />
                    <span className="relative h-2 w-2 rounded-full bg-accent" />
                  </span>
                  <span className="font-mono text-[11px]">SCANNING</span>
                </div>
                <span className="vh-glass rounded-full px-3 py-1.5 font-mono text-[11px]">
                  98% match
                </span>
              </div>

              {/* Crosshair */}
              <div className="absolute inset-12 border border-foreground/40 rounded-2xl">
                <span className="absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-accent rounded-tl-md" />
                <span className="absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-accent rounded-tr-md" />
                <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-accent rounded-bl-md" />
                <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-accent rounded-br-md" />
              </div>

              {/* Bottom result chip */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="vh-glass rounded-2xl p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-foreground/10 grid place-items-center">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="vh-eyebrow">Identified</div>
                    <div className="text-sm font-medium truncate">
                      Nike Air Force 1 '07 — Triple White
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="vh-eyebrow">From</div>
                    <div className="text-sm font-mono">$92</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating spec card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="hidden md:block absolute -left-10 top-1/3 vh-glass rounded-2xl p-3 w-48"
            >
              <div className="vh-eyebrow mb-1">Confidence</div>
              <div className="font-mono text-2xl">98.2%</div>
              <div className="mt-2 h-1 rounded-full bg-foreground/10 overflow-hidden">
                <div className="h-full w-[98%] bg-accent rounded-full" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
