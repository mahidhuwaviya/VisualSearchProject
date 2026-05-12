import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function Nav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 pt-4">
        <div className="vh-glass flex items-center justify-between rounded-full pl-5 pr-2 py-2">
          <Link to="/" className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="font-mono text-sm tracking-tight">visualhunt</span>
            <span className="text-muted-foreground font-mono text-xs">/ beta</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <Link to="/hunt"      activeProps={{ className: "text-foreground font-medium" }} className="vh-link-underline hover:text-foreground transition-colors">The Hunt</Link>
            <Link to="/assistant" activeProps={{ className: "text-foreground font-medium" }} className="vh-link-underline hover:text-foreground transition-colors">Assistant</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="rounded-full bg-foreground text-background hover:bg-foreground/90">
              <Link to="/hunt">Start hunting</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
