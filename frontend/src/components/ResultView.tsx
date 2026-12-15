import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlertCircle, CheckCircle2, FileText, Package, Network, Copy,
  RotateCcw, ShieldAlert, ChevronDown, ChevronRight, Layers,
  Code2, X, Download,
} from 'lucide-react';
import clsx from 'clsx';
import type { Analysis, Category } from '../types';
import { fmtBytes } from '../api';
import { ScoreRing } from './ScoreRing';
import { copyText } from '../lib/clipboard';

const TEXT_COLOR: Record<Category, string> = {
  low: 'text-ok', medium: 'text-warn', high: 'text-hot', critical: 'text-crit',
};
const DOT_COLOR: Record<Category, string> = {
  low: 'bg-ok', medium: 'bg-warn', high: 'bg-hot', critical: 'bg-crit',
};
const RING_COLOR: Record<Category, string> = {
  low: 'border-ok/40 bg-ok/10 text-ok',
  medium: 'border-warn/40 bg-warn/10 text-warn',
  high: 'border-hot/40 bg-hot/10 text-hot',
  critical: 'border-crit/40 bg-crit/10 text-crit',
};

export function ResultView({ result, onReset }: { result: Analysis; onReset: () => void }) {
  const r = result.risk;
  const cat = r.category;
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [similar, setSimilar] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/similar/${result.hashes.sha256}`)
      .then(res => res.json())
      .then(d => setSimilar(d.similar || []))
      .catch(() => {});
  }, [result.hashes.sha256]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setShowJson(false); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  return (
    <div className="space-y-4">
      <div className="card p-6 sm:p-7">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <button
            onClick={() => setShowBreakdown(s => !s)}
            className="transition-transform hover:scale-[1.03] active:scale-[0.98]"
            title="Click to expand score breakdown"
          >
            <ScoreRing score={r.score} category={cat} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Verdict
              <button onClick={() => setShowBreakdown(s => !s)} className="rounded p-0.5 hover:bg-elev2">
                {showBreakdown ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </button>
            </div>
            <div className={clsx('mt-1 text-2xl font-semibold tracking-tight sm:text-3xl', TEXT_COLOR[cat])}>
              {r.verdict}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
              <span>{fmtBytes(result.hashes.size)}</span>
              <span>entropy {result.entropy}</span>
              <span className="truncate">{result.filename.replace(/^tl_\d+_/, '')}</span>
            </div>
            <HashRow label="SHA256" value={result.hashes.sha256} />
            <HashRow label="SHA1" value={result.hashes.sha1} />
            {result.tlsh && (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="mono text-[11px] uppercase tracking-wider text-faint">TLSH</span>
                <span className="mono truncate text-[12px] text-muted">{result.tlsh.slice(0, 40)}…</span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <a
              href={`/report/${result.hashes.sha256}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[12px] text-muted hover:border-white/[0.16] hover:text-fg"
            >
              <Download size={13} /> Report
            </a>
            <button onClick={() => setShowJson(true)}
              className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[12px] text-muted hover:border-white/[0.16] hover:text-fg">
              <Code2 size={13} /> JSON
            </button>
            <button onClick={onReset}
              className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-3 py-1.5 text-[12px] text-muted hover:border-white/[0.16] hover:text-fg">
              <RotateCcw size={13} /> New scan
            </button>
          </div>
        </div>
      </div>

      {showBreakdown && (
        <div className="card p-5 sm:p-6 animate-in">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
            <Layers size={14} /> Score breakdown · every point traceable
          </div>
          <div className="space-y-2.5">
            {r.reasons.length === 0 && (
              <div className="text-[13px] text-muted">No contributing rules — score is 0</div>
            )}
            {r.reasons.map((reason, i) => (
              <div key={i} className="rounded-lg border border-white/[0.06] bg-elev2/40 p-3">
                <div className="flex items-start gap-3">
                  <div className={clsx('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', DOT_COLOR[cat])} />
                  <div className="flex-1 text-[13px]">{reason}</div>
                </div>
                {result.yara_hits[i]?.offset && (
                  <div className="mono mt-2 ml-4 break-all rounded bg-bg px-2 py-1 text-[11px] text-faint">
                    rule fired at {result.yara_hits[i].offset}
                    {result.yara_hits[i].matched_hex && ` · bytes ${result.yara_hits[i].matched_hex.slice(0, 40)}…`}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && (
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
            <Layers size={14} /> Similar samples · TLSH fuzzy match
          </div>
          <div className="space-y-2.5">
            {similar.map((s, i) => (
              <div key={i} className="rounded border border-white/[0.06] bg-elev2/40 p-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{s.filename.replace(/^tl_\d+_/, '')}</div>
                    <div className="mono text-[11px] text-faint">{s.sha256.slice(0, 24)}…</div>
                  </div>
                  <span className="mono text-[13px] font-semibold">{s.score}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-accent2"
                      style={{ width: `${s.similarity}%` }}
                    />
                  </div>
                  <span className="mono w-12 text-right text-[12px] text-accent">{s.similarity}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.yara_hits.length > 0 && (
        <Section icon={<ShieldAlert size={15} />} label="YARA hits" badge={`${result.yara_hits.length}`}>
          <div className="divide-y divide-white/[0.06]">
            {result.yara_hits.map((h, i) => (
              <div key={i} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <div className="mono break-all text-[13px] font-medium">{h.rule}</div>
                  {h.description && <div className="mt-1 text-[12px] text-muted">{h.description}</div>}
                  {h.offset && (
                    <div className="mono mt-1 text-[11px] text-faint">
                      offset {h.offset}{h.matched_hex && ` · matched ${h.matched_hex.slice(0, 24)}…`}
                    </div>
                  )}
                </div>
                <SeverityChip severity={h.severity} />
              </div>
            ))}
          </div>
        </Section>
      )}

      {(result.indicators.urls.length > 0 || result.indicators.ips.length > 0 || result.indicators.emails.length > 0) && (
        <Section icon={<Network size={15} />} label="Indicators">
          <div className="space-y-4">
            {result.indicators.urls.length > 0 && <IndicatorRow label="URLs" items={result.indicators.urls} />}
            {result.indicators.ips.length > 0 && <IndicatorRow label="IPs" items={result.indicators.ips} />}
            {result.indicators.emails.length > 0 && <IndicatorRow label="Emails" items={result.indicators.emails} />}
          </div>
        </Section>
      )}

      {result.pe && (
        <Section icon={<FileText size={15} />} label="PE analysis">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Stat label="machine" value={result.pe.machine} />
            <Stat label="sections" value={String(result.pe.sections.length)} />
            <Stat label="imports" value={String(result.pe.imports.length)} />
            <Stat label="dlls" value={String(result.pe.dlls.length)} />
          </div>
          {result.pe.sections.length > 0 && (
            <div className="mt-5 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">Section entropy</div>
              {result.pe.sections.map((s, i) => {
                const pct = Math.min(100, (s.entropy / 8) * 100);
                const color = s.entropy > 7 ? '#f87171' : s.entropy > 6 ? '#fbbf24' : '#34d399';
                return (
                  <div key={i}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="mono">{s.name || '?'}</span>
                      <span className="mono" style={{ color }}>{s.entropy.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      )}

      {result.archive && (
        <Section icon={<Package size={15} />} label={`Archive · ${result.archive.type}`}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Stat label="entries" value={String(result.archive.count)} />
          </div>
        </Section>
      )}

      {result.virustotal && !('error' in result.virustotal) && (
        <Section icon={<CheckCircle2 size={15} />} label="VirusTotal">
          <div className="flex items-baseline gap-6">
            <div>
              <div className="mono text-2xl font-semibold text-crit">{result.virustotal.malicious}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">malicious</div>
            </div>
            <div>
              <div className="mono text-2xl font-semibold text-muted">{result.virustotal.total}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">total engines</div>
            </div>
          </div>
        </Section>
      )}

      {showJson && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowJson(false)}
        >
          <div
            className="card max-h-[85vh] w-full max-w-3xl overflow-hidden animate-slide"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
                <Code2 size={14} /> Full JSON response
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { copyText(JSON.stringify(result, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
                  className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-elev2 px-2.5 py-1 text-[11px] text-muted hover:text-fg"
                >
                  <Copy size={11} /> {copied ? 'Copied' : 'Copy'}
                </button>
                <button onClick={() => setShowJson(false)} className="rounded p-1 text-muted hover:bg-elev2">
                  <X size={14} />
                </button>
              </div>
            </div>
            <pre className="mono max-h-[70vh] overflow-auto bg-bg p-4 text-[12px] leading-relaxed text-muted">
{JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ icon, label, badge, children }: { icon: ReactNode; label: string; badge?: string; children: ReactNode }) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">
        <span>{icon}</span><span>{label}</span>
        {badge && <span className="rounded-full bg-elev2 px-2 py-0.5 text-[10px] text-fg/70">{badge}</span>}
      </div>
      {children}
    </div>
  );
}

function HashRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copyText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="mt-1.5 flex items-center gap-2">
      <span className="mono text-[11px] uppercase tracking-wider text-faint">{label}</span>
      <button onClick={copy} className="mono group flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[12px] text-muted hover:bg-elev2 hover:text-fg">
        <span className="max-w-[220px] truncate sm:max-w-[320px]">{value}</span>
        <Copy size={11} className="opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
      {copied && <span className="text-[11px] text-ok">copied</span>}
    </div>
  );
}

function SeverityChip({ severity }: { severity: string }) {
  const s = severity.toLowerCase();
  const cls = s === 'critical' ? 'text-crit bg-crit/10 border-crit/20'
    : s === 'high' ? 'text-hot bg-hot/10 border-hot/20'
    : s === 'medium' ? 'text-warn bg-warn/10 border-warn/20'
    : 'text-ok bg-ok/10 border-ok/20';
  return <span className={clsx('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider', cls)}>{severity}</span>;
}

function IndicatorRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <div className="mb-2 text-[11px] uppercase tracking-wider text-faint">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <span key={i} className="mono max-w-full truncate rounded-md border border-white/[0.06] bg-elev2 px-2 py-1 text-[11px] text-fg/80">{item}</span>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-faint">{label}</div>
      <div className="mono mt-0.5 text-[13px]">{value}</div>
    </div>
  );
}
