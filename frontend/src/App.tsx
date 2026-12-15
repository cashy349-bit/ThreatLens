import { useEffect, useState } from 'react';
import { FileText, Globe, Package, ShieldAlert, Search, ArrowLeftRight } from 'lucide-react';
import { Nav } from './components/Nav';
import { Dropzone } from './components/Dropzone';
import { UrlPanel } from './components/UrlPanel';
import { BatchPanel } from './components/BatchPanel';
import { RulesPanel } from './components/RulesPanel';
import { HashLookup } from './components/HashLookup';
import { CompareView } from './components/CompareView';
import { ResultView } from './components/ResultView';
import { UrlResultView } from './components/UrlResultView';
import { BatchResultView } from './components/BatchResultView';
import { HistorySidebar } from './components/HistorySidebar';
import { api } from './api';
import type { Analysis, ScanSummary, UrlResult, BatchResult } from './types';

type Mode = 'file' | 'url' | 'batch' | 'rules' | 'hash' | 'compare';

export default function App() {
  const [mode, setMode] = useState<Mode>('file');
  const [result, setResult] = useState<Analysis | null>(null);
  const [urlResult, setUrlResult] = useState<UrlResult | null>(null);
  const [batchResult, setBatchResult] = useState<BatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);

  const loadHistory = () => api.scans().then(setHistory).catch(() => {});
  useEffect(() => {
    loadHistory();
    const id = setInterval(loadHistory, 5000);
    return () => clearInterval(id);
  }, []);

  async function handleFile(file: File) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.analyze(file);
      setResult(r);
      loadHistory();
    } catch (e: any) { setError(String(e?.message || e)); }
    finally { setLoading(false); }
  }
  async function handleUrl(url: string) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.analyzeUrl(url);
      setUrlResult(r);
    } catch (e: any) { setError(String(e?.message || e)); }
    finally { setLoading(false); }
  }
  async function handleBatch(file: File) {
    setLoading(true); setError(null);
    setResult(null); setUrlResult(null); setBatchResult(null);
    try {
      const r = await api.batch(file);
      setBatchResult(r);
      loadHistory();
    } catch (e: any) { setError(String(e?.message || e)); }
    finally { setLoading(false); }
  }

  function reset() {
    setResult(null); setUrlResult(null); setBatchResult(null); setError(null);
  }

  const tab = (m: Mode, label: string, Icon: any) => {
    const active = mode === m;
    return (
      <button
        onClick={() => { setMode(m); reset(); }}
        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-semibold transition-all whitespace-nowrap"
        style={{
          background: active ? '#4f8fff' : 'transparent',
          color: active ? '#ffffff' : '#8b9099',
          boxShadow: active ? '0 4px 20px rgba(79,143,255,0.3)' : 'none',
        }}
      >
        <Icon size={13} /> {label}
      </button>
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Nav onJump={(m) => { if (m === 'file' || m === 'url' || m === 'batch') { setMode(m); reset(); } }} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-20 pt-10">
        <div className="mb-8 text-center">
          <div
            className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium"
            style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.08)', color: '#8b9099' }}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Local-first · zero telemetry
          </div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl" style={{ color: '#e8eaed' }}>
            File triage,
            <br />
            <span style={{ color: '#4f8fff' }}>in one drop.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] sm:text-base" style={{ color: '#8b9099' }}>
            Files, URLs, archives, custom rules. Every point traceable.
          </p>
        </div>

        <div className="mb-6 flex justify-center overflow-x-auto">
          <div
            className="inline-flex gap-1 rounded-xl p-1"
            style={{ background: '#0f1115', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            {tab('file', 'File', FileText)}
            {tab('url', 'URL', Globe)}
            {tab('batch', 'Batch', Package)}
            {tab('rules', 'Rules', ShieldAlert)}
            {tab('hash', 'Hash', Search)}
            {tab('compare', 'Compare', ArrowLeftRight)}
          </div>
        </div>

        {mode === 'file' && <Dropzone onFile={handleFile} loading={loading} />}
        {mode === 'url' && <UrlPanel onAnalyze={handleUrl} loading={loading} />}
        {mode === 'batch' && <BatchPanel onBatch={handleBatch} loading={loading} />}
        {mode === 'rules' && <RulesPanel />}
        {mode === 'hash' && <HashLookup />}
        {mode === 'compare' && <CompareView />}

        {error && (
          <div
            className="mt-4 rounded-lg px-4 py-3 text-sm"
            style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.4)', color: '#f87171' }}
          >
            {error}
          </div>
        )}

        {result && <div className="mt-8 animate-in"><ResultView result={result} onReset={reset} /></div>}
        {urlResult && <div className="mt-8 animate-in"><UrlResultView result={urlResult} onReset={reset} /></div>}
        {batchResult && <div className="mt-8 animate-in"><BatchResultView result={batchResult} onReset={reset} /></div>}

        <HistorySidebar scans={history} />
      </main>
      <footer
        className="py-5 text-center text-xs"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', color: '#5c6370' }}
      >
        ThreatLens · local-first · MIT ·{' '}
        <a href="https://github.com/cashy349-bit/ThreatLens" target="_blank" rel="noopener noreferrer"
           className="underline-offset-2 hover:text-white hover:underline">source on GitHub</a>
      </footer>
    </div>
  );
}
