import { useRef, useState } from 'react';
import { Package, Loader2 } from 'lucide-react';

export function BatchPanel({ onBatch, loading }: { onBatch: (f: File) => void; loading: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [filename, setFilename] = useState('');

  const handle = (f: File) => { setFilename(f.name); onBatch(f); };

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {
        e.preventDefault(); setDragging(false);
        const f = e.dataTransfer?.files?.[0]; if (f) handle(f);
      }}
      onClick={() => !loading && inputRef.current?.click()}
      className="relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center transition-all"
      style={{
        background: dragging ? 'rgba(79,143,255,0.08)' : '#0f1115',
        borderColor: dragging ? '#4f8fff' : 'rgba(255,255,255,0.14)',
      }}
    >
      <input
        ref={inputRef} type="file" accept=".zip" className="hidden" disabled={loading}
        onChange={e => { const f = e.target.files?.[0]; if (f) handle(f); e.currentTarget.value = ''; }}
      />
      <div
        className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{
          background: 'rgba(79,143,255,0.12)',
          border: '2px solid rgba(79,143,255,0.35)',
          color: '#4f8fff',
        }}
      >
        {loading ? <Loader2 size={28} className="animate-spin" /> : <Package size={28} />}
      </div>
      <div className="text-lg font-semibold" style={{ color: '#e8eaed' }}>
        {loading ? 'Analyzing archive…' : dragging ? 'Drop to analyze' : 'Drop a .zip archive'}
      </div>
      <div className="mt-1.5 text-sm" style={{ color: '#8b9099' }}>
        Every file inside scored, sorted by risk
      </div>
      {filename && (
        <div
          className="mono mt-3 inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-[11px]"
          style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.06)', color: '#8b9099' }}
        >
          {filename}
        </div>
      )}
      <div
        className="mt-4 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
        style={{ background: '#4f8fff', boxShadow: '0 8px 30px rgba(79,143,255,0.3)' }}
      >
        Choose zip
      </div>
    </div>
  );
}
