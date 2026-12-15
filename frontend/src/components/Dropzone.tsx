import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, FolderOpen, Loader2, Command } from 'lucide-react';
import clsx from 'clsx';

export function Dropzone({
  onFile,
  loading,
}: {
  onFile: (f: File) => void;
  loading: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  const [filename, setFilename] = useState('');
  const dragCounter = useRef(0);

  const handle = useCallback(
    (f: File) => {
      setFilename(f.name);
      onFile(f);
    },
    [onFile]
  );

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
      if (dragCounter.current <= 0) {
        setDragging(false);
        dragCounter.current = 0;
      }
    };
    const drop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0;
      setDragging(false);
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
      className={clsx(
        'relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200',
        dragging
          ? 'border-accent bg-accent/[0.08]'
          : 'border-white/[0.12] bg-elev/40 hover:border-accent/60 hover:bg-elev/70',
        loading && 'pointer-events-none opacity-80'
      )}
    >
      {/* native file input fills the whole card — taps go directly to the OS picker */}
      <input
        type="file"
        className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        disabled={loading}
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) handle(f);
          e.currentTarget.value = '';
        }}
      />

      <div className="pointer-events-none relative flex flex-col items-center gap-4 px-6 py-10 text-center sm:py-14">
        <div
          className={clsx(
            'flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-colors',
            dragging
              ? 'border-accent bg-accent/20 text-accent'
              : 'border-accent/40 bg-accent/10 text-accent'
          )}
        >
          {loading ? (
            <Loader2 size={30} className="animate-spin" />
          ) : (
            <Upload size={30} strokeWidth={2} />
          )}
        </div>

        <div>
          <div className="text-lg font-semibold text-fg">
            {loading
              ? 'Analyzing…'
              : dragging
                ? 'Drop to analyze'
                : 'Drop a file to analyze'}
          </div>
          <div className="mt-1 text-sm text-muted">
            20 MB max · local analysis · nothing leaves this device
          </div>
        </div>

        {/* obvious primary button */}
        <div className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors">
          <FolderOpen size={18} />
          Choose file
        </div>

        {filename && (
          <div className="mono max-w-full truncate rounded-md border border-white/[0.06] bg-elev2 px-3 py-1 text-xs text-muted">
            {filename}
          </div>
        )}

        <div className="flex items-center gap-2 text-[11px] text-faint">
          <Command size={11} />
          <span>V to paste · drag anywhere on page</span>
        </div>
      </div>
    </label>
  );
}
