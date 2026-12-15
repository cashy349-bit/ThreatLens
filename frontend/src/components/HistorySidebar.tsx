import { Clock } from 'lucide-react';
import clsx from 'clsx';
import type { ScanSummary } from '../types';

export function HistorySidebar({ scans }: { scans: ScanSummary[] }) {
  if (scans.length === 0) return null;

  return (
    <div className="mt-10">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        <Clock size={12} />
        Recent scans
      </div>
      <div className="card divide-y divide-white/[0.04] overflow-hidden">
        {scans.map(s => (
          <div
            key={s.sha256 + s.created_at}
            className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-elev2/50"
          >
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium">
                {s.filename.replace(/^tl_\d+_/, '')}
              </div>
              <div className="mono mt-0.5 truncate text-[11px] text-faint">
                {s.sha256.slice(0, 16)}…
              </div>
            </div>
            <span
              className={clsx(
                'mono text-[15px] font-semibold',
                s.category === 'critical'
                  ? 'text-crit'
                  : s.category === 'high'
                    ? 'text-hot'
                    : s.category === 'medium'
                      ? 'text-warn'
                      : 'text-ok'
              )}
            >
              {s.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
