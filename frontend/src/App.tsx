import { useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { Dropzone } from './components/Dropzone';
import { UrlPanel } from './components/UrlPanel';
import { BatchPanel } from './components/BatchPanel';
import { ResultView } from './components/ResultView';
import { HistorySidebar } from './components/HistorySidebar';
import { api } from './api';
import type { Analysis, ScanSummary, UrlResult, BatchResult } from './types';

type Mode = 'file' | 'url' | 'batch';

export default function App() {
  const [mode, setMode] = useState<Mode>('file');
  const [result, setResult] = useState<Analysis | null>(null);
  const [urlResult, setUrlResult] = useState<UrlResult | null>(null);
  const [batchResult, setBatchResult] = useState<BatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);

  const loadHistory = () => api.scans().then(setHistory).catch(() => {});
  useEffect(() => { loadHistory(); }, []);

  async function handleFile(file: File) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.analyze(file);
      setResult(r);
      loadHistory();
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally { setLoading(false); }
  }

  async function handleUrl(url: string) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.analyzeUrl(url);
      setUrlResult(r);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally { setLoading(false); }
  }

  async function handleBatch(file: File) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.batch(file);
      setBatchResult(r);
      loadHistory();
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally { setLoading(false); }
  }

  function reset() {
    setResult(null); setUrlResult(null); setBatchResult(null); setError(null);
  }

  const modeTab = (m: Mode, label: string) => (
    <button
      onClick={() => { setMode(m); reset(); }}
      className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
        mode === m ? 'bg-elev2 text-fg' : 'text-muted hover:text-fg'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Nav />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-5 pb-16 pt-10">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              File triage, in one drop.
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted sm:text-base">
              Files, URLs, or a whole archive. Local-first. Every point traceable.
            </p>
          </div>

          <div className="mb-6 flex justify-center gap-1 rounded-lg border border-white/[0.06] bg-elev/40 p-1 w-fit mx-auto">
            {modeTab('file', 'File')}
            {modeTab('url', 'URL')}
            {modeTab('batch', 'Batch zip')}
          </div>

          {mode === 'file' && <Dropzone onFile={handleFile} loading={loading} />}
          {mode === 'url' && <UrlPanel onAnalyze={handleUrl} loading={loading} />}
          {mode === 'batch' && <BatchPanel onBatch={handleBatch} loading={loading} />}

          {error && (
            <div className="mt-4 rounded-lg border border-crit/40 bg-crit/10 px-4 py-3 text-sm text-crit">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-8 animate-in">
              <ResultView result={result} onReset={reset} />
            </div>
          )}

          {urlResult && (
            <div className="mt-8 animate-in">
              <UrlResultView result={urlResult} onReset={reset} />
            </div>
          )}

          {batchResult && (
            <div className="mt-8 animate-in">
              <BatchResultView result={batchResult} onReset={reset} />
            </div>
          )}

          <HistorySidebar scans={history.slice(0, 8)} />
        </div>
      </main>

      <footer className="border-t border-white/[0.06] py-5 text-center text-xs text-faint">
        ThreatLens · local-first · MIT ·{' '}
        <a href="https://github.com/cashy349-bit/ThreatLens" target="_blank" rel="noopener noreferrer"
           className="underline-offset-2 hover:text-fg hover:underline">source on GitHub</a>
      </footer>
    </div>
  );
}

// --- inline result views (extracted to keep file count sane) ---

import { UrlResultView } from './components/UrlResultView';
import { BatchResultView } from './components/BatchResultView';
