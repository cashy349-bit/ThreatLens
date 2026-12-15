import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, FolderOpen, Loader2, Command } from 'lucide-react';
import { useHotkey } from '../lib/hotkeys';

export function Dropzone({ onFile, loading }: { onFile: (f: File) => void; loading: boolean }) {
  const [dragging, setDragging] = useState(false);
  const [filename, setFilename] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const handle = useCallback((f: File) => {
    setFilename(f.name);
    onFile(f);
  }, [onFile]);

  useHotkey('ctrl+o', () => inputRef.current?.click());

  useEffect(() => {
    const enter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current++;
      if (e.dataTransfer?.types.includes('Files')) setDragging(true);
    };
    const over = (e: DragEvent) => e.preventDefault();
    const leave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current--;
      if (dragCounter.current <= 0) { setDragging(false); dragCounter.current = 0; }
    };
    const drop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0; setDragging(false);
      const f = e.dataTransfer?.files?.[0];
      if (f) handle(f);
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, [handle]);

  return (
    <label
      className="relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all"
      style={{
        background: dragging ? 'rgba(79,143,255,0.08)' : '#0f1115',
        borderColor: dragging ? '#4f8fff' : 'rgba(255,255,255,0.14)',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        disabled={loading}
        onChange={e => { const f = e.target.files?.[0]; if (f) handle(f); e.currentTarget.value = ''; }}
      />
      <div className="pointer-events-none relative flex flex-col items-center gap-4 px-6 py-12 text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{
            background: 'rgba(79,143,255,0.12)',
            border: '2px solid rgba(79,143,255,0.35)',
            color: '#4f8fff',
          }}
        >
          {loading ? <Loader2 size={28} className="animate-spin" /> : <Upload size={28} strokeWidth={2} />}
        </div>
        <div>
          <div className="text-lg font-semibold" style={{ color: '#e8eaed' }}>
            {loading ? 'Analyzing…' : 'Drop a file or click to choose'}
          </div>
          <div className="mt-1.5 text-sm" style={{ color: '#8b9099' }}>
            20 MB cap · local-only · nothing leaves this device
          </div>
        </div>
        <div
          className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white"
          style={{ background: '#4f8fff', boxShadow: '0 8px 30px rgba(79,143,255,0.3)' }}
        >
          <FolderOpen size={16} /> Choose file
        </div>
        {filename && (
          <div
            className="mono max-w-full truncate rounded-md px-2.5 py-1 text-[11px]"
            style={{ background: '#16181d', border: '1px solid rgba(255,255,255,0.06)', color: '#8b9099' }}
          >
            {filename}
          </div>
        )}
        <div className="flex items-center gap-2 text-[10px]" style={{ color: '#5c6370' }}>
          <Command size={10} /> O to open · V to paste · drag anywhere
        </div>
      </div>
    </label>
  );
}
