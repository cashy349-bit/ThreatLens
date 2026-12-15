import type { UrlResult, Category } from '../types';
import { ScoreRing } from './ScoreRing';
import { RotateCcw, ArrowRight, ShieldCheck, History } from 'lucide-react';
import clsx from 'clsx';

const TEXT_COLOR: Record<Category, string> = {
  low: 'text-ok', medium: 'text-warn', high: 'text-hot', critical: 'text-crit',
};
const DOT_COLOR: Record<Category, string> = {
  low: 'bg-ok', medium: 'bg-warn', high: 'bg-hot', critical: 'bg-crit',
};

export function UrlResultView({ result, onReset }: { result: UrlResult; onReset: () => void }) {
  const r = result.risk;
  return (
    <div className="space-y-4">
      <div className="card p-6 sm:p-7">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={r.score} category={r.category} />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">URL verdict</div>
            <div className={clsx('mt-1 text-2xl font-semibold tracking-tight sm:text-3xl', TEXT_COLOR[r.category])}>
              {r.verdict}
            </div>
            <div className="mono mt-3 break-all text-[13px] text-muted">{result.url}</div>
            {result.final_url !== result.url && (
              <div className="mono mt-1 break-all text-[11px] text-faint">→ {result.final_url}</div>
            )}
          </div>
          <button onClick={onReset}
            className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[12px] text-muted hover:text-fg">
            <RotateCcw size={13} /> New
          </button>
        </div>
      </div>

      {r.reasons.length > 0 && (
        <div className="card p-5 sm:p-6">
          <div className="mb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">Reasons</div>
          <ul className="space-y-2">
            {r.reasons.map((x, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[14px]">
                <div className={clsx('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', DOT_COLOR[r.category])} />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.redirect_chain.length > 1 && (
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
            <ArrowRight size={14} /> Redirect chain ({result.redirect_chain.length - 1} hops)
          </div>
          <div className="relative space-y-0 pl-5">
            <div className="absolute left-2 top-2 bottom-2 w-px bg-white/[0.08]" />
            {result.redirect_chain.map((h, i) => (
              <div key={i} className="relative flex items-center gap-3 py-2">
                <div className="absolute -left-[14px] h-2 w-2 rounded-full border-2 border-bg bg-accent" />
                <span className="mono rounded bg-elev2 px-2 py-0.5 text-[11px] text-faint">{h.status}</span>
                <span className="mono break-all text-[12px]">{h.url}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.tls && (
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
            <ShieldCheck size={14} /> TLS certificate
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-faint">valid</div>
              <div className={clsx('mono mt-0.5 text-[13px]', result.tls.valid ? 'text-ok' : 'text-crit')}>
                {result.tls.valid ? 'yes' : 'no'}
              </div>
            </div>
            {result.tls.issuer && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-faint">issuer</div>
                <div className="mono mt-0.5 text-[13px]">{result.tls.issuer}</div>
              </div>
            )}
            {result.tls.days_left !== undefined && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-faint">expires in</div>
                <div className={clsx('mono mt-0.5 text-[13px]', result.tls.days_left < 30 ? 'text-warn' : 'text-fg')}>
                  {result.tls.days_left} days
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {result.whois && (
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
            <History size={14} /> WHOIS
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-faint">created</div>
              <div className="mono mt-0.5 text-[13px]">{result.whois.created}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-faint">age</div>
              <div className={clsx('mono mt-0.5 text-[13px]', result.whois.age_days < 30 ? 'text-crit' : result.whois.age_days < 180 ? 'text-warn' : 'text-fg')}>
                {result.whois.age_days} days
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
