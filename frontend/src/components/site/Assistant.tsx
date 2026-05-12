import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const FULL = "This Citizen Eco-Drive uses light-powered movement â€” no battery swaps. Strap is interchangeable, case is 42mm stainless. Comparable refs sell for $230â€“$280; this listing at $248 is fair.";

export function Assistant() {
  const [text, setText] = useState("");

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i++;
      setText(FULL.slice(0, i));
      if (i >= FULL.length) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="assistant" className="relative py-28 sm:py-36 border-t border-hairline overflow-hidden">
      <div className="absolute inset-0 vh-grid-bg opacity-30 pointer-events-none" aria-hidden />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="vh-card-elevated p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-9 w-9 rounded-xl bg-accent text-accent-foreground grid place-items-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium">Hunt Assistant</div>
                <div className="vh-eyebrow">streaming Â· sse</div>
              </div>
              <div className="ml-auto flex gap-1">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                    style={{ animation: `vh-blink 1.4s ${i * 0.15}s infinite` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-surface p-5 border border-hairline">
              <div className="vh-eyebrow mb-2">You asked</div>
              <p className="text-sm">Is this watch worth $248?</p>
            </div>

            <div className="mt-3 rounded-2xl bg-accent-soft p-5 border border-accent/20">
              <div className="vh-eyebrow mb-2 text-accent">Assistant</div>
              <p className="text-sm leading-relaxed">
                {text}
                <span className="vh-cursor h-4" />
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2">
          <span className="vh-eyebrow">[ Flow 05 / Realtime ]</span>
          <h2 className="vh-display text-5xl sm:text-7xl mt-4">
            An assistant<br />
            <em className="text-muted-foreground">that types back.</em>
          </h2>
          <p className="mt-6 text-muted-foreground max-w-lg leading-relaxed">
            Server-Sent Events stream Gemini's reasoning into the UI character
            by character, so product advice feels immediate while shoppers compare
            price, condition, and fit.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 max-w-md">
            <motion.div whileHover={{ y: -2 }} className="vh-card p-5">
              <div className="font-mono text-3xl text-accent">{"<"}100<span className="text-base">ms</span></div>
              <div className="vh-eyebrow mt-2">Response feel</div>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} className="vh-card p-5">
              <div className="font-mono text-3xl text-accent">22<span className="text-base">/sec</span></div>
              <div className="vh-eyebrow mt-2">Token stream</div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

