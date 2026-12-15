import { Github } from 'lucide-react';

const REPO_URL = 'https://github.com/cashy349-bit/ThreatLens';

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <div className="absolute inset-0 h-2 w-2 animate-ping rounded-full bg-accent opacity-40" />
          </div>
          <span className="text-sm font-semibold tracking-tight">ThreatLens</span>
          <span className="ml-1 hidden rounded-full border border-white/[0.06] bg-elev px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-muted sm:inline">
            v0.1
          </span>
        </div>
        <nav className="flex items-center gap-4 text-sm text-muted">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-fg"
            aria-label="GitHub repository"
          >
            <Github size={15} />
            <span className="hidden sm:inline">Source</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
