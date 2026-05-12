import { motion } from "framer-motion";

const STEPS = [
  "Decoding pixels",
  "Identifying product",
  "Searching Amazon",
  "Searching Flipkart",
  "Searching Myntra",
  "Ranking results",
];

export function HuntScanning({ image }: { image: string }) {
  return (
    <div className="grid lg:grid-cols-2 gap-6 items-center">
      <div className="vh-card-elevated p-3 relative overflow-hidden">
        <div className="aspect-square rounded-2xl overflow-hidden relative">
          <img src={image} alt="Hunting" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-background/40" />
          {/* scan line */}
          <motion.div
            className="absolute left-0 right-0 h-[2px] bg-accent shadow-[0_0_24px_var(--accent)]"
            initial={{ top: "0%" }}
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-4 border border-accent/40 rounded-xl" />
        </div>
      </div>

      <div>
        <span className="vh-eyebrow">[ Hunting · please wait ]</span>
        <h2 className="vh-display text-4xl sm:text-5xl mt-3 mb-8">
          Reading the frame, <em className="text-muted-foreground">talking to the web.</em>
        </h2>

        <ul className="space-y-3">
          {STEPS.map((s, i) => (
            <motion.li
              key={s}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.18, duration: 0.4 }}
              className="flex items-center gap-3 text-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <span>{s}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
