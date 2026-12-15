import { useEffect, useRef, useState } from 'react';
import { Github, Search, X, FileText, Globe, Package, ExternalLink } from 'lucide-react';

const REPO = 'https://github.com/cashy349-bit/ThreatLens';

type Cmd = {
  id: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ size?: number }>;
  action: () => void;
};

export function Nav({ onJump }: { onJump?: (mode: 'file' | 'url' | 'batch') => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const jump = (m: 'file' | 'url' | 'batch') => {
    if (onJump) onJump(m);
    setOpen(false);
    setQ('');
  };

  const cmds: Cmd[] = [
    { id: 'file',  label: 'Analyze a file',  hint: 'drop · ⌘O · paste',       icon: FileText, action: () => jump('file') },
    { id: 'url',   label: 'Analyze a URL',   hint: 'redirects · TLS · WHOIS', icon: Globe,    action: () => jump('url') },
    { id: 'batch', label: 'Batch a .zip',    hint: 'sort every file by risk', icon: Package,  action: () => jump('batch') },
    { id: 'gh',    label: 'Open GitHub',     hint: 'source repository',       icon: Github,   action: () => { window.open(REPO, '_blank'); setOpen(false); } },
  ];

  const filtered = q.trim()
    ? cmds.filter(c =>
        c.label.toLowerCase().includes(q.toLowerCase()) ||
        c.hint.toLowerCase().includes(q.toLowerCase()))
    : cmds;

  useEffect(() => { setIdx(0); }, [q, open]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(v => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      } else if (open) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(i + 1, filtered.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(i - 1, 0)); }
        else if (e.key === 'Enter') {
          e.preventDefault();
          const c = filtered[idx];
          if (c) c.action();
        }
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, filtered, idx]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  return (
    <>
      <header
        className="sticky top-0 z-50"
        style={{ background: 'rgba(7,8,10,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="h-2 w-2 rounded-full" style={{ background: '#4f8fff' }} />
              <div className="absolute inset-0 h-2 w-2 animate-ping rounded-full" style={{ background: '#4f8fff', opacity: 0.4 }} />
            </div>
            <span className="text-sm font-semibold tracking-tight" style={{ color: '#e8eaed' }}>ThreatLens</span>
            <span
              className="ml-1 hidden rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest sm:inline"
              style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.08)', color: '#8b9099' }}
            >
              v0.2
            </span>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <button
              onClick={() => setOpen(true)}
              className="hidden items-center gap-2 rounded-md px-2.5 py-1 text-[12px] transition-colors sm:flex"
              style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.08)', color: '#8b9099' }}
            >
              <Search size={12} />
              <span>Search</span>
              <kbd className="mono rounded px-1.5 py-0.5 text-[10px]" style={{ background: '#07080a', color: '#5c6370' }}>⌘K</kbd>
            </button>
            <button
              onClick={() => setOpen(true)}
              className="sm:hidden rounded-md p-1.5"
              style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.08)', color: '#8b9099' }}
              aria-label="Search"
            >
              <Search size={14} />
            </button>
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 transition-colors"
              style={{ color: '#8b9099' }}
            >
              <Github size={15} />
              <span className="hidden sm:inline">Source</span>
            </a>
          </nav>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-24"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg animate-slide overflow-hidden rounded-xl"
            style={{ background: '#0f1115', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <Search size={14} style={{ color: '#5c6370' }} />
              <input
                ref={inputRef}
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Jump to a command…"
                className="flex-1 bg-transparent text-[14px] focus:outline-none"
                style={{ color: '#e8eaed' }}
              />
              <button onClick={() => setOpen(false)} className="rounded p-1" style={{ color: '#8b9099' }}>
                <X size={14} />
              </button>
            </div>

            <div className="max-h-[300px] overflow-auto p-1">
              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-[13px]" style={{ color: '#5c6370' }}>
                  No matches for "{q}"
                </div>
              )}
              {filtered.map((c, i) => {
                const Icon = c.icon;
                const active = i === idx;
                return (
                  <button
                    key={c.id}
                    onMouseEnter={() => setIdx(i)}
                    onClick={c.action}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[13px] transition-colors"
                    style={{
                      background: active ? '#16181d' : 'transparent',
                      color: '#e8eaed',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={14} />
                      <span>{c.label}</span>
                    </div>
                    <span className="mono text-[11px]" style={{ color: '#5c6370' }}>{c.hint}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="flex items-center justify-between px-4 py-2 text-[10px]"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)', color: '#5c6370' }}
            >
              <span>↑↓ navigate · ⏎ select · Esc close</span>
              <span>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
