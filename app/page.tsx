'use client';

import { useState } from 'react';

const FIELDS = [
  { name: 'machineType', label: 'Machine Type', placeholder: 'Type of CNC machine', type: 'select', options: ['3-axis CNC Router', '4-axis CNC Router', '5-axis CNC Mill', 'CNC Lathe', 'CNC Plasma Cutter', 'CNC Laser Cutter', 'Waterjet', 'Multi-tool CNC'] },
  { name: 'material', label: 'Workpiece Material', placeholder: 'e.g., Aluminum 6061, Steel 1018, Oak', type: 'select', options: ['Aluminum 6061', 'Aluminum 7075', 'Mild Steel (1018)', 'Stainless Steel (304)', 'Titanium (Ti-6Al-4V)', 'Brass', 'Delrin / Acetal', 'HDPE', 'Plywood', 'Oak / Hardwood', 'Carbon Fiber', 'FR4 PCB material', 'Acrylic / PMMA', 'PVC'] },
  { name: 'toolType', label: 'Tool Type', placeholder: 'e.g., Carbide 3-flute endmill', type: 'select', options: ['Carbide 2-flute endmill', 'Carbide 3-flute endmill', 'Carbide 4-flute endmill', 'HSS endmill', 'Carbide ball nose', 'Carbide V-bit (90°)', 'Carbide V-bit (60°)', 'Carbide chamfer mill', 'Carbide drill', 'Carbide chipbreaker', 'Diamond coated endmill'] },
  { name: 'operationType', label: 'Operation Type', placeholder: 'Roughing, finishing, or both', type: 'select', options: ['Roughing only', 'Finishing only', 'Roughing + Finishing', 'Adaptive clearing', 'Slotting', 'Profiling', 'Pocket roughing', 'Contour finishing', 'Engraving / V-carve'] },
  { name: 'spindlePower', label: 'Spindle Power', placeholder: 'Spindle motor power', type: 'select', options: ['800W (compact router)', '1.5kW', '2.2kW', '3kW', '5kW+ (industrial)', 'Unknown'] },
  { name: 'workpieceDimensions', label: 'Workpiece Dimensions', placeholder: 'e.g., 200x150x25mm', type: 'text' },
];

export default function Home() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleChange = (name: string, value: string) => setValues(prev => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = await res.json();
      setResult(data.result || data.error || 'No response.');
    } catch (err: any) { setResult('Error: ' + err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100 flex flex-col">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-lg font-bold">⚙</div>
          <div>
            <h1 className="text-xl font-semibold">CNC Toolpath & Feed/Speed Optimizer</h1>
            <p className="text-sm text-gray-400">Machining strategy & parameter recommendations via AI</p>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col gap-5">
            <h2 className="text-sm font-semibold text-violet-400 uppercase tracking-wider">Machining Setup</h2>
            {FIELDS.map(field => (
              <div key={field.name} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-300">{field.label}</label>
                {field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-violet-500 transition-colors">
                    <option value="">Select...</option>
                    {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input type="text" value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} placeholder={field.placeholder} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors" />
                )}
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg transition-all">
            {loading ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Generating...</span> : 'Generate Toolpath Strategy'}
          </button>
        </form>
        {result && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h3 className="font-semibold text-violet-400 mb-4">Generated Machining Plan</h3>
            <pre className="whitespace-pre-wrap text-sm text-gray-300 leading-relaxed font-mono">{result}</pre>
          </div>
        )}
      </main>
    </div>
  );
}