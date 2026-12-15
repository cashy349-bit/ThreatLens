import { useEffect } from 'react';

export function useHotkey(combo: string, cb: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const parts = combo.toLowerCase().split('+');
      const key = parts.pop() || '';
      const needCtrl = parts.includes('ctrl') || parts.includes('cmd') || parts.includes('meta');
      const needShift = parts.includes('shift');
      const ctrlOk = needCtrl ? (e.ctrlKey || e.metaKey) : true;
      const shiftOk = needShift ? e.shiftKey : true;
      if (e.key.toLowerCase() === key && ctrlOk && shiftOk) {
        e.preventDefault();
        cb();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [combo, cb]);
}
