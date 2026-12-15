import { useState } from 'react';
import type { BatchResult } from '../types';
import { RotateCcw, ShieldAlert, ArrowUpDown } from 'lucide-react';
import clsx from 'clsx';

type SortKey = 'score' | 'filename' | 'size';

export function BatchResultView({ result, onReset }: { result: BatchResult; onReset: () => void }) {
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [asc, setAsc] = useState(false);
  const s = result.summary;
  const files = [...result.files].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number);
    return asc ? cmp : -cmp;
  });

  const sortBtn = (k: SortKey, label: string) => (
    <button
      onClick={() => { setSortKey(k); setAsc(sortKey === k ? !asc : false); }}
      className="flex items-center gap-1 font-medium hover:text-fg"
    >
      {label}
      <ArrowUpDown size={10} className={clsx(sortKey === k ? 'text-accent' : 'text-faint')} />
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Batch result</div>
            <div className="mt-1 text-2xl font-semibold">
              {s.count} files · {s.critical + s.high} need attention
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.critical > 0 && <span className="pill border-crit/40 text-crit">{s.critical} critical</span>}
              {s.high > 0 && <span className="pill border-hot/40 text-hot">{s.high} high</span>}
              {s.medium > 0 && <span className="pill border-warn/40 text-warn">{s.medium} medium</span>}
              {s.low > 0 && <span className="pill border-ok/40 text-ok">{s.low} clean</span>}
            </div>
          </div>
          <button onClick={onReset}
            className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[12px] text-muted hover:text-fg">
            <RotateCcw size={13} /> New
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="border-b border-white/[0.06] bg-elev2/50 text-left text-muted">
            <tr>
              <th className="px-4 py-2.5">{sortBtn('filename', 'file')}</th>
              <th className="px-4 py-2.5">{sortBtn('score', 'score')}</th>
              <th className="px-4 py-2.5">{sortBtn('size', 'size')}</th>
              <th className="px-4 py-2.5 font-medium">yara</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {files.map((f, i) => (
              <tr key={i} className="hover:bg-elev2/40">
                <td className="mono max-w-[220px] truncate px-4 py-2.5">{f.filename}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.05]">
                      <div className={clsx(
                        'absolute inset-y-0 left-0 rounded-full',
                        f.category === 'critical' ? 'bg-crit'
                        : f.category === 'high' ? 'bg-hot'
                        : f.category === 'medium' ? 'bg-warn' : 'bg-ok'
                      )} style={{ width: `${Math.min(100, f.score)}%` }} />
                    </div>
                    <span className={clsx(
                      'mono font-semibold',
                      f.category === 'critical' ? 'text-crit'
                      : f.category === 'high' ? 'text-hot'
                      : f.category === 'medium' ? 'text-warn' : 'text-ok'
                    )}>{f.score}</span>
                  </div>
                </td>
                <td className="mono px-4 py-2.5 text-muted">{f.size} B</td>
                <td className="px-4 py-2.5 text-muted">
                  {f.yara_rules.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ShieldAlert size={11} className="text-hot" />
                      <span className="mono text-[11px]">{f.yara_rules.join(', ')}</span>
                    </div>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
