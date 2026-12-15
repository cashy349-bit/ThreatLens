import { useState } from 'react';
import { Search, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export function HashLookup() {
  const [sha, setSha] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function lookup() {
    setLoading(true); setError(null); setResult(null);
    try {
      const r = await fetch(`/api/hash/${sha.trim()}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail || 'lookup failed');
      setResult(d);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally { setLoading(false); }
  }

  return (
    <div className="rounded-2xl p-6" style={{ background: '#0f1115', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="mb-4 flex items-center gap-2" style={{ color: '#8b9099' }}>
        <Search size={16} />
        <span className="text-[13px] font-medium">Have a SHA256 hash? Look it up</span>
      </div>
      <form onSubmit={e => { e.preventDefault(); if (sha.trim()) lookup(); }} className="flex gap-3">
        <input
          value={sha}
          onChange={e => setSha(e.target.value)}
          placeholder="64-char sha256 hex"
          className="mono flex-1 rounded-lg px-4 py-2.5 text-[13px] focus:outline-none"
          style={{ background: '#07080a', border: '1px solid rgba(255,255,255,0.1)', color: '#e8eaed' }}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!sha.trim() || loading}
          className="rounded-lg px-5 py-2.5 text-[13px] font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: '#4f8fff' }}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : 'Look up'}
        </button>
      </form>

      {result && (
        <div className="mt-4 rounded-lg p-4" style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.06)' }}>
          {result.found ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[13px]" style={{ color: '#34d399' }}>
                <CheckCircle2 size={14} /> Found locally — cached scan
              </div>
              <div className="text-[12px]" style={{ color: '#8b9099' }}>
                <span className="mono">{result.result.filename}</span> · score {result.result.risk.score} ({result.result.risk.category})
              </div>
              <a
                href={`/report/${result.sha256 || sha}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded px-2.5 py-1 text-[12px] font-medium"
                style={{ background: '#4f8fff', color: 'white' }}
              >
                Open report →
              </a>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-[13px]" style={{ color: '#8b9099' }}>
              <AlertCircle size={14} style={{ color: '#fbbf24' }} />
              <div>
                Not found locally.
                {result.virustotal && !('error' in result.virustotal) && (
                  <div className="mt-2">
                    VirusTotal: <b style={{ color: '#f87171' }}>{result.virustotal.malicious}</b> / {result.virustotal.total} engines flagged
                  </div>
                )}
                <div className="mt-1 text-[11px]" style={{ color: '#5c6370' }}>
                  Drop the file on the File tab to analyze it locally.
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {error && (
        <div className="mt-3 text-[13px]" style={{ color: '#f87171' }}>{error}</div>
      )}
    </div>
  );
}
