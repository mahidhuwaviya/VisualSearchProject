import { motion } from "framer-motion";
import { Search, Sparkles, Tag, Package, Building2, LayoutGrid } from "lucide-react";
import type { HuntResponse } from "@/lib/hunt-mock";

export function IdentifiedBento({ hunt }: { hunt: HuntResponse }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
      {/* Visual Identity */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} 
        animate={{ opacity: 1, y: 0 }}
        className="vh-card overflow-hidden group"
      >
        <div className="aspect-[16/9] sm:aspect-square relative overflow-hidden">
          <img 
            src={hunt.queryImage} 
            alt="Query" 
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-md border border-white/10 text-[10px] font-mono uppercase tracking-wider text-white shadow-xl">
              <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Source Image
            </div>
          </div>
        </div>
        <div className="p-5 border-t border-hairline">
          <div className="vh-eyebrow mb-3 flex items-center gap-2">
            <Search className="w-3 h-3" />
            Visual Signature
          </div>
          <h3 className="text-xl font-display leading-tight mb-1">
            {hunt.identified.brand} {hunt.identified.model}
          </h3>
          <p className="text-sm text-muted-foreground/80 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            {hunt.identified.colorway}
          </p>
        </div>
      </motion.div>

      {/* Gemini Analysis Results */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }}
        className="vh-card p-6 flex flex-col relative overflow-hidden"
      >
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-accent/10 blur-3xl rounded-full" />
        
        <div className="flex items-center justify-between mb-6">
          <div className="vh-eyebrow flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-accent" />
            Gemini Analysis
          </div>
          <div className="text-[10px] font-mono text-accent/80 px-2 py-0.5 rounded border border-accent/20 bg-accent/5">
            100% Match
          </div>
        </div>

        <div className="space-y-6 flex-1">
          {/* Core Data */}
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-hairline">
                <Package className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-mono">Product Name</div>
                <div className="text-sm font-medium text-foreground/90">{hunt.identified.model}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-hairline">
                <Building2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-mono">Brand</div>
                <div className="text-sm font-medium text-foreground/90">{hunt.identified.brand}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-hairline">
                <LayoutGrid className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-mono">Category</div>
                <div className="text-sm font-medium text-foreground/90">{hunt.identified.category}</div>
              </div>
            </div>
          </div>

          <div className="vh-hairline opacity-50" />

          {/* Tags / Attributes */}
          <div className="space-y-3">
            <div className="vh-eyebrow flex items-center gap-2">
              <Tag className="w-3 h-3" />
              Extracted Attributes
            </div>
            <div className="flex flex-wrap gap-2">
              {hunt.attributes.map((a, i) => (
                <span 
                  key={`${a.label}-${i}`}
                  className="px-2.5 py-1 rounded-md bg-secondary/50 border border-hairline text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-default"
                >
                  {a.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-hairline/50">
          <p className="text-[10px] leading-relaxed text-muted-foreground/60 italic">
            Vision AI successfully extracted branding and product specifications from the visual signature.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
