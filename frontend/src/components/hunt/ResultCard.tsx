import { motion } from "framer-motion";
import { Star, ExternalLink } from "lucide-react";
import type { ShoppingResult } from "@/lib/hunt-mock";

export function ResultCard({ item, index }: { item: ShoppingResult; index: number }) {
  const href = item.url;
  const open = () => {
    if (href) window.open(href, "_blank", "noopener,noreferrer");
  };
  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.04, 0.4) }}
      onClick={open}
      className="group break-inside-avoid mb-4 sm:mb-5 vh-card overflow-hidden cursor-pointer"
    >
      <div className="relative overflow-hidden aspect-[4/5] w-full bg-surface-elevated">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%231a1a1a'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='14' fill='%23666'%3EImage unavailable%3C/text%3E%3C/svg%3E";
          }}
        />
        <div className="absolute top-3 left-3 vh-glass rounded-full px-2.5 py-1 font-mono text-[10px]">
          {item.source}
        </div>
        {!item.inStock && (
          <div className="absolute top-3 right-3 vh-glass rounded-full px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
            Out of stock
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full vh-glass rounded-full px-3 py-2 text-xs font-medium flex items-center justify-center gap-1.5"
            >
              Buy on {item.shipping || item.source} <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <span className="w-full vh-glass rounded-full px-3 py-2 text-xs font-medium flex items-center justify-center gap-1.5 opacity-70">
              No link available
            </span>
          )}
        </div>
      </div>
      <figcaption className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-sm leading-snug line-clamp-2">{item.title}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-sm text-accent">{item.price}</span>
            {item.originalPrice && (
              <span className="font-mono text-[11px] text-muted-foreground line-through">
                {item.originalPrice}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Star className="h-3 w-3 fill-current text-accent" />
            <span className="font-mono">{item.rating || "—"}</span>
            {item.reviews ? <span>· {item.reviews}</span> : null}
          </div>
        </div>
        <div className="vh-eyebrow mt-2 truncate">{item.shipping}</div>
      </figcaption>
    </motion.figure>
  );
}
