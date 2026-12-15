import type { Analysis, ScanSummary } from './types';

async function j<T>(r: Response): Promise<T> {
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
  return r.json() as Promise<T>;
}

export const api = {
  async analyze(file: File): Promise<Analysis> {
    const fd = new FormData();
    fd.append('file', file);
    return j(await fetch('/api/analyze', { method: 'POST', body: fd }));
  },
  async scans(limit = 20): Promise<ScanSummary[]> {
    const r = await fetch(`/api/scans?limit=${limit}`);
    const data = await j<{ scans: ScanSummary[] }>(r);
    return data.scans;
  },
  async health(): Promise<{ ok: boolean; version: string }> {
    return j(await fetch('/api/health'));
  },
};

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function catColor(c: string): string {
  return ({ low: 'ok', medium: 'warn', high: 'hot', critical: 'crit' } as Record<string, string>)[c] || 'ok';
}
