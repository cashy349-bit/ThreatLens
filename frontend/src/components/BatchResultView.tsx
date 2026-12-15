import type { BatchResult } from '../types';
import { RotateCcw } from 'lucide-react';
import clsx from 'clsx';

export function BatchResultView({ result, onReset }: { result: BatchResult; onReset: () => void }) {
  const s = result.summary;
  return (
    <div className="space-y-3">
      <div className="card p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Batch result</div>
            <div className="mt-1 text-2xl font-semibold">
              {s.count} files · {s.critical + s.high} need attention
            </div>
            <div className="mt-2 flex gap-4 text-[13px]">
              {s.critical > 0 && <span className="text-crit">{s.critical} critical</span>}
              {s.high > 0 && <span className="text-hot">{s.high} high</span>}
              {s.medium > 0 && <span className="text-warn">{s.medium} medium</span>}
              {s.low > 0 && <span className="text-ok">{s.low} clean</span>}
            </div>
          </div>
          <button onClick={onReset}
            className="flex items-center gap-2 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[13px] text-muted hover:text-fg">
            <RotateCcw size={14} /> New
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="border-b border-white/[0.06] bg-elev2/50">
            <tr className="text-left text-muted">
              <th className="px-4 py-2.5 font-medium">file</th>
              <th className="px-4 py-2.5 font-medium">score</th>
              <th className="px-4 py-2.5 font-medium">yara</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {result.files.map((f, i) => (
              <tr key={i} className="hover:bg-elev2/50">
                <td className="mono max-w-[240px] truncate px-4 py-2.5">{f.filename}</td>
                <td className="px-4 py-2.5">
                  <span className={clsx(
                    'mono font-semibold',
                    f.category === 'critical' ? 'text-crit'
                    : f.category === 'high' ? 'text-hot'
                    : f.category === 'medium' ? 'text-warn' : 'text-ok'
                  )}>{f.score}</span>
                </td>
                <td className="px-4 py-2.5 text-muted">{f.yara_rules.length > 0 ? f.yara_rules.join(', ') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
