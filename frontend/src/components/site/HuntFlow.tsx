import { motion } from "framer-motion";
import { Camera, Cpu, ShoppingBag, MessageSquare } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: Camera,
    title: "Capture",
    body: "Point your camera. Real-time framing guidance ensures the data is clean before it's sent.",
  },
  {
    n: "02",
    icon: Cpu,
    title: "Identify",
    body: "Gemini parses the frame into structured product attributes — brand, model, colorway, condition.",
  },
  {
    n: "03",
    icon: ShoppingBag,
    title: "Compare",
    body: "Live shopping results from Amazon, Flipkart and Myntra appear in a Bento layout.",
  },
  {
    n: "04",
    icon: MessageSquare,
    title: "Refine",
    body: "Drill down with text, ask the AI assistant, or open a P2P chat with a seller.",
  },
];

export function HuntFlow() {
  return (
    <section id="hunt" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
          <div>
            <span className="vh-eyebrow">[ Flow 02 / The Hunt ]</span>
            <h2 className="vh-display text-5xl sm:text-7xl mt-4 max-w-2xl">
              Four moves<br />
              <span className="italic text-muted-foreground">from photo to checkout.</span>
            </h2>
          </div>
          <p className="text-muted-foreground max-w-sm">
            A single pipeline. No tabs, no menus. Built so a first-time user
            understands it in under three seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-hairline rounded-3xl overflow-hidden border border-hairline">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="group relative bg-background p-8 sm:p-10 min-h-[280px] flex flex-col justify-between transition-colors hover:bg-surface"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-muted-foreground">{s.n}</span>
                <s.icon className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" />
              </div>
              <div>
                <h3 className="vh-display text-3xl mb-3">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
