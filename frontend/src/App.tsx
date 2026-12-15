import { useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { Dropzone } from './components/Dropzone';
import { ResultView } from './components/ResultView';
import { HistorySidebar } from './components/HistorySidebar';
import { api } from './api';
import type { Analysis, ScanSummary } from './types';

export default function App() {
  const [result, setResult] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);

  const loadHistory = () => api.scans().then(setHistory).catch(() => {});

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleFile(file: File) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await api.analyze(file);
      setResult(r);
      loadHistory();
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
  }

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
              Local-first analysis — hashes, entropy, YARA, PE sections.
              Every point on the score is traceable.
            </p>
          </div>

          <Dropzone onFile={handleFile} loading={loading} />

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

          <HistorySidebar scans={history.slice(0, 8)} />
        </div>
      </main>

      <footer className="border-t border-white/[0.06] py-5 text-center text-xs text-faint">
        ThreatLens · local-first · MIT ·{' '}
        <a
          href="https://github.com/cashy349-bit/ThreatLens"
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-2 transition-colors hover:text-fg hover:underline"
        >
          source on GitHub
        </a>
      </footer>
    </div>
  );
}
