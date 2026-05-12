import { Link } from "@tanstack/react-router";

type FooterLink = { label: string; to?: string; href?: string };

const COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "The Hunt", to: "/hunt" },
      { label: "Marketplace", to: "/marketplace" },
      { label: "Trust Gate", to: "/verify" },
      { label: "Assistant", to: "/assistant" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Manifesto", to: "/about" },
      { label: "Careers", href: "mailto:careers@visualhunt.dev" },
      { label: "Press", href: "mailto:press@visualhunt.dev" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy", to: "/privacy" },
      { label: "Terms", to: "/terms" },
      { label: "Sellers", to: "/verify" },
      { label: "Cookies", to: "/privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="font-mono text-sm">visualhunt</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              A visual discovery layer over the open shopping web.
            </p>
          </div>

          {COLUMNS.map((c) => (
            <div key={c.heading}>
              <div className="vh-eyebrow mb-4">{c.heading}</div>
              <ul className="space-y-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link
                        to={l.to}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors vh-link-underline"
                      >
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors vh-link-underline"
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 vh-hairline" />
        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} VisualHunt Labs · All rights reserved</span>
          <span>VisualHunt · v0.1.0-beta</span>
        </div>
      </div>
    </footer>
  );
}
