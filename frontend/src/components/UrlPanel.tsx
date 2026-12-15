import { useState } from 'react';
import { Globe, Loader2, Sparkles } from 'lucide-react';

const PRESETS = [
  { label: 'bit.ly', url: 'https://bit.ly/3test', hint: 'shortener → redirect chain' },
  { label: 'example.com', url: 'https://example.com', hint: 'clean domain' },
  { label: 'raw IP', url: 'http://45.33.32.156', hint: '+20 raw IP · no TLS' },
  { label: 'phish', url: 'http://paypal-login.xyz', hint: '+12 TLD · +10 pattern' },
];

export function UrlPanel({ onAnalyze, loading }: { onAnalyze: (url: string) => void; loading: boolean }) {
  const [url, setUrl] = useState('');
  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: '#0f1115', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="mb-4 flex items-center gap-2" style={{ color: '#8b9099' }}>
        <Globe size={16} />
        <span className="text-[13px] font-medium">URL reputation · redirects · TLS · WHOIS</span>
      </div>
      <form
        onSubmit={e => { e.preventDefault(); if (url.trim()) onAnalyze(url.trim()); }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="https://example.com/login"
          className="mono flex-1 rounded-lg px-4 py-2.5 text-[14px] focus:outline-none"
          style={{ background: '#07080a', border: '1px solid rgba(255,255,255,0.1)', color: '#e8eaed' }}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!url.trim() || loading}
          className="rounded-lg px-5 py-2.5 text-[14px] font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: '#4f8fff' }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : 'Analyze'}
        </button>
      </form>

      <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#5c6370' }}>
          <Sparkles size={11} /> Try one
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map(p => (
            <button
              key={p.url}
              type="button"
              onClick={() => setUrl(p.url)}
              disabled={loading}
              className="flex flex-col items-start gap-0.5 rounded-md px-2.5 py-1.5 text-left transition-colors disabled:opacity-50"
              style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <span className="mono text-[11px]" style={{ color: '#e8eaed' }}>{p.label}</span>
              <span className="text-[10px]" style={{ color: '#5c6370' }}>{p.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
