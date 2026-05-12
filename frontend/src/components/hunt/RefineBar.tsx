import { ArrowDownUp, SlidersHorizontal } from "lucide-react";

type Props = {
  sort: "Relevance" | "Low to High" | "High to Low";
  onSortChange: (sort: "Relevance" | "Low to High" | "High to Low") => void;
  resultCount: number;
};

export function RefineBar({ sort, onSortChange, resultCount }: Props) {
  return (
    <div className="sticky top-20 z-30">
      <div className="vh-glass rounded-2xl p-2 flex items-center gap-2">
        {/* Result label */}
        <span className="flex-1 font-mono text-xs text-muted-foreground px-3">
          {resultCount} {resultCount === 1 ? "result" : "results"} found
        </span>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 border-l border-hairline pl-2">
          <div className="relative flex items-center">
            <ArrowDownUp className="absolute left-2.5 h-3 w-3 text-muted-foreground pointer-events-none" />
            <select
              value={sort}
              onChange={(e) =>
                onSortChange(e.target.value as "Relevance" | "Low to High" | "High to Low")
              }
              className="appearance-none bg-transparent border border-hairline hover:border-muted-foreground/30 rounded-full pl-7 pr-8 py-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer outline-none"
            >
              <option value="Relevance" className="bg-background text-foreground">Relevance</option>
              <option value="Low to High" className="bg-background text-foreground">Price: Low → High</option>
              <option value="High to Low" className="bg-background text-foreground">Price: High → Low</option>
            </select>
          </div>
        </div>

        <button
          aria-label="More filters"
          className="hidden sm:grid place-items-center h-9 w-9 rounded-full hover:bg-surface-elevated text-muted-foreground hover:text-foreground transition"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
