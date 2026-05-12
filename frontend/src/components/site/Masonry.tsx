import { motion } from "framer-motion";
import g1 from "@/assets/grid-1.jpg";
import g2 from "@/assets/grid-2.jpg";
import g3 from "@/assets/grid-3.jpg";
import g4 from "@/assets/grid-4.jpg";
import g5 from "@/assets/grid-5.jpg";
import g6 from "@/assets/grid-6.jpg";

type Item = {
  src: string; alt: string; title: string; price: string;
  source: string; ratio: string;
};

const ITEMS: Item[] = [
  { src: g1, alt: "Watch", title: "Citizen Eco-Drive Skeleton", price: "$248", source: "Amazon", ratio: "aspect-square" },
  { src: g2, alt: "Denim", title: "Levi's Vintage Trucker", price: "$118", source: "Myntra", ratio: "aspect-[3/4]" },
  { src: g3, alt: "Mug", title: "Hasami Porcelain Mug", price: "$32", source: "Flipkart", ratio: "aspect-[4/3]" },
  { src: g4, alt: "Headphones", title: "Sony WH-1000XM5", price: "$329", source: "Amazon", ratio: "aspect-[4/5]" },
  { src: g5, alt: "Wallet", title: "Bellroy Slim Sleeve", price: "$89", source: "Myntra", ratio: "aspect-[5/4]" },
  { src: g6, alt: "Plant", title: "Anthurium in Terracotta", price: "$54", source: "Local B2B", ratio: "aspect-[3/4]" },
];

export function Masonry() {
  return (
    <section className="relative py-28 sm:py-36 border-t border-hairline">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="vh-eyebrow">[ Sample / Results ]</span>
            <h2 className="vh-display text-4xl sm:text-6xl mt-4">
              A masonry of <em className="text-muted-foreground">matches.</em>
            </h2>
          </div>
          <span className="hidden md:block font-mono text-xs text-muted-foreground">
            6 of 248 results · sorted by relevance
          </span>
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-5 [column-fill:_balance]">
          {ITEMS.map((item, i) => (
            <motion.figure
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group break-inside-avoid mb-4 sm:mb-5 vh-card overflow-hidden cursor-pointer"
            >
              <div className={`relative overflow-hidden ${item.ratio}`}>
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 vh-glass rounded-full px-2.5 py-1 font-mono text-[10px]">
                  {item.source}
                </div>
              </div>
              <figcaption className="p-4 flex items-center justify-between gap-2">
                <span className="text-sm truncate">{item.title}</span>
                <span className="font-mono text-sm text-accent">{item.price}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
