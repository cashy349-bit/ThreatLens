import { Clock, Flame } from 'lucide-react';
import clsx from 'clsx';
import type { ScanSummary } from '../types';

export function HistorySidebar({ scans }: { scans: ScanSummary[] }) {
  if (scans.length === 0) return null;

  const heat = { critical: 0, high: 0, medium: 0, low: 0 };
  scans.forEach(s => { heat[s.category] = (heat[s.category] || 0) + 1; });
  const total = scans.length;

  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-3">
      <div className="card p-5 sm:p-6 lg:col-span-2">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          <Clock size={12} /> Recent scans ({scans.length})
        </div>
        <div className="space-y-1">
          {scans.slice(0, 8).map((s, i) => (
            <div key={i} className="flex items-center justify-between gap-4 rounded-md px-3 py-2 transition-colors hover:bg-elev2/50">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium">{s.filename.replace(/^tl_\d+_/, '')}</div>
                <div className="mono text-[11px] text-faint">{s.sha256.slice(0, 16)}…</div>
              </div>
              <span className={clsx(
                'mono text-[14px] font-semibold',
                s.category === 'critical' ? 'text-crit'
                : s.category === 'high' ? 'text-hot'
                : s.category === 'medium' ? 'text-warn' : 'text-ok'
              )}>{s.score}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          <Flame size={12} /> Risk distribution
        </div>
        <div className="space-y-3">
          {(['critical', 'high', 'medium', 'low'] as const).map(cat => {
            const n = heat[cat];
            const pct = total > 0 ? Math.round((n / total) * 100) : 0;
            return (
              <div key={cat}>
                <div className="mb-1 flex items-center justify-between text-[12px]">
                  <span className="capitalize text-muted">{cat}</span>
                  <span className="mono">{n}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    className={clsx('h-full rounded-full transition-all',
                      cat === 'critical' ? 'bg-crit'
                      : cat === 'high' ? 'bg-hot'
                      : cat === 'medium' ? 'bg-warn' : 'bg-ok'
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
