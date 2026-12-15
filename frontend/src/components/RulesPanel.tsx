import { useEffect, useState } from 'react';
import { ShieldAlert, Save, Check, X, Loader2 } from 'lucide-react';

export function RulesPanel() {
  const [rule, setRule] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/rules')
      .then(r => r.json())
      .then(d => { setRule(d.custom || ''); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, []);

  async function save() {
    setLoading(true); setSaved(null); setError(null);
    try {
      const r = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rule }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.detail || 'save failed');
      } else {
        setSaved('rule saved — drop a file on the File tab to test it');
        setTimeout(() => setSaved(null), 4000);
      }
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally { setLoading(false); }
  }

  return (
    <div className="rounded-2xl p-6" style={{ background: '#0f1115', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="mb-4 flex items-center gap-2" style={{ color: '#8b9099' }}>
        <ShieldAlert size={16} />
        <span className="text-[13px] font-medium">Custom YARA rules — saved rules load on every scan</span>
      </div>

      <textarea
        value={rule}
        onChange={e => setRule(e.target.value)}
        rows={14}
        spellCheck={false}
        placeholder={`rule My_Detection {
    meta:
        description = "detects suspicious pattern"
        severity = "medium"
    strings:
        $a = "suspicious-string" nocase
    condition:
        $a
}`}
        className="mono w-full rounded-lg px-4 py-3 text-[12px] leading-relaxed focus:outline-none"
        style={{
          background: '#07080a',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#e8eaed',
          resize: 'vertical',
        }}
      />

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={save}
          disabled={loading || !rule.trim()}
          className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-[13px] font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: '#4f8fff' }}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save & reload
        </button>
        {saved && (
          <div className="flex items-center gap-1.5 text-[13px]" style={{ color: '#34d399' }}>
            <Check size={14} /> {saved}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-1.5 text-[13px]" style={{ color: '#f87171' }}>
            <X size={14} /> {error}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-lg p-3 text-[12px] leading-relaxed" style={{ background: '#16181d', color: '#8b9099' }}>
        <div className="mb-1.5 font-semibold" style={{ color: '#e8eaed' }}>Try this to see it fire:</div>
        <pre className="mono text-[11px]" style={{ color: '#8b9099' }}>{`rule Test_PowerShell {
    meta:
        description = "test detection"
        severity = "high"
    strings:
        $a = "powershell" nocase
    condition:
        $a
}`}</pre>
        <div className="mt-2">Paste → Save → go to <b style={{ color: '#e8eaed' }}>File</b> tab → drop <code className="mono" style={{ color: '#e8eaed' }}>suspicious_ps.txt</code> → the new rule fires.</div>
      </div>
    </div>
  );
}
