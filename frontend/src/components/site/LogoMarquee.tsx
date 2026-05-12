const PARTNERS = [
  "AMAZON", "FLIPKART", "MYNTRA", "AJIO", "TATA CLIQ",
  "NYKAA", "MEESHO", "SHOPIFY", "ETSY",
];

export function LogoMarquee() {
  const items = [...PARTNERS, ...PARTNERS];
  return (
    <section className="relative py-16 border-y border-hairline overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 mb-8 flex items-center justify-between">
        <span className="vh-eyebrow">Live shopping signal across</span>
        <span className="vh-eyebrow hidden sm:inline">9 marketplaces · realtime</span>
      </div>

      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-32 z-10 bg-gradient-to-r from-background to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-32 z-10 bg-gradient-to-l from-background to-transparent" />
        <div className="flex gap-16 vh-marquee whitespace-nowrap">
          {items.map((p, i) => (
            <span
              key={i}
              className="vh-display text-4xl sm:text-6xl text-muted-foreground/40 hover:text-foreground transition-colors"
            >
              {p}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
