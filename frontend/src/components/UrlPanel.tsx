import { useState } from 'react';
import { Globe, Loader2 } from 'lucide-react';

export function UrlPanel({ onAnalyze, loading }: { onAnalyze: (url: string) => void; loading: boolean }) {
  const [url, setUrl] = useState('');
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-elev/40 p-6">
      <div className="mb-4 flex items-center gap-2 text-muted">
        <Globe size={16} />
        <span className="text-[13px] font-medium">Paste a URL — analyze redirects, TLS, WHOIS</span>
      </div>
      <form
        onSubmit={e => { e.preventDefault(); if (url.trim()) onAnalyze(url.trim()); }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://example.com/login"
          className="mono flex-1 rounded-lg border border-white/[0.1] bg-bg px-4 py-2.5 text-[14px] text-fg placeholder:text-faint focus:border-accent focus:outline-none"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!url.trim() || loading}
          className="rounded-lg bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-accent2 active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : 'Analyze'}
        </button>
      </form>
    </div>
  );
}
