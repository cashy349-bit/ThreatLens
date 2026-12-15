import { useRef } from 'react';
import { Package, Loader2 } from 'lucide-react';

export function BatchPanel({ onBatch, loading }: { onBatch: (f: File) => void; loading: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-white/[0.12] bg-elev/40 p-10 text-center transition-all hover:border-accent/60">
      <input
        ref={inputRef}
        type="file"
        accept=".zip"
        className="hidden"
        disabled={loading}
        onChange={e => { const f = e.target.files?.[0]; if (f) onBatch(f); e.currentTarget.value = ''; }}
      />
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-2 border-accent/40 bg-accent/10 text-accent">
        {loading ? <Loader2 size={26} className="animate-spin" /> : <Package size={26} />}
      </div>
      <div className="text-lg font-semibold">{loading ? 'Analyzing archive…' : 'Drop a .zip'}</div>
      <div className="mt-1 text-sm text-muted">Every file inside gets scored, sorted by risk</div>
      <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white">
        Choose zip
      </div>
    </label>
  );
}
