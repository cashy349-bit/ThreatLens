import { useState } from 'react';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';
import { Dropzone } from './Dropzone';
import { ResultView } from './ResultView';
import { api } from '../api';
import type { Analysis } from '../types';

export function CompareView() {
  const [left, setLeft] = useState<Analysis | null>(null);
  const [right, setRight] = useState<Analysis | null>(null);
  const [leftName, setLeftName] = useState('');
  const [rightName, setRightName] = useState('');
  const [loadingL, setLoadingL] = useState(false);
  const [loadingR, setLoadingR] = useState(false);

  async function loadSide(side: 'L' | 'R', file: File) {
    const set = side === 'L' ? setLeft : setRight;
    const setN = side === 'L' ? setLeftName : setRightName;
    const setLoad = side === 'L' ? setLoadingL : setLoadingR;
    setLoad(true);
    setN(file.name);
    try {
      const r = await api.analyze(file);
      set(r);
    } catch (e) { console.error(e); }
    finally { setLoad(false); }
  }

  function reset() {
    setLeft(null); setRight(null); setLeftName(''); setRightName('');
  }

  function diffSummary(): string | null {
    if (!left || !right) return null;
    const ls = left.risk.score, rs = right.risk.score;
    const lr = new Set(left.yara_hits.map(h => h.rule));
    const rr = new Set(right.yara_hits.map(h => h.rule));
    const onlyL = [...lr].filter(r => !rr.has(r));
    const onlyR = [...rr].filter(r => !lr.has(r));
    const parts: string[] = [];
    if (ls !== rs) parts.push(`Left scored ${ls}, right scored ${rs} — ${rs > ls ? 'right is more suspicious' : 'left is more suspicious'}`);
    if (onlyL.length) parts.push(`Rules only on left: ${onlyL.join(', ')}`);
    if (onlyR.length) parts.push(`Rules only on right: ${onlyR.join(', ')}`);
    return parts.length ? parts.join(' · ') : 'Both files look similar in risk and rules';
  }

  const diff = diffSummary();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2" style={{ color: '#8b9099' }}>
          <ArrowLeftRight size={16} />
          <span className="text-[13px] font-medium">Compare two files — side by side</span>
        </div>
        {(left || right) && (
          <button onClick={reset}
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px]"
            style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.08)', color: '#8b9099' }}>
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#5c6370' }}>
            {leftName ? `LEFT — ${leftName}` : 'LEFT'}
          </div>
          {!left && <Dropzone onFile={(f) => loadSide('L', f)} loading={loadingL} />}
          {left && <ResultView result={left} onReset={() => setLeft(null)} />}
        </div>
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#5c6370' }}>
            {rightName ? `RIGHT — ${rightName}` : 'RIGHT'}
          </div>
          {!right && <Dropzone onFile={(f) => loadSide('R', f)} loading={loadingR} />}
          {right && <ResultView result={right} onReset={() => setRight(null)} />}
        </div>
      </div>

      {diff && (
        <div className="rounded-2xl p-5" style={{ background: '#0f1115', border: '1px solid rgba(79,143,255,0.4)' }}>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#4f8fff' }}>
            <ArrowLeftRight size={12} /> Diff
          </div>
          <div className="text-[14px]" style={{ color: '#e8eaed' }}>{diff}</div>
        </div>
      )}
    </div>
  );
}
