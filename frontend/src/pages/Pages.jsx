import { useState } from 'react'; import { api } from '../services/api';
export const Home = () => <div><h1 className="text-3xl font-bold">Building a Responsible India Through Intelligent Technology.</h1>
  <p className="mt-3">Detect the mistake. Educate the citizen. Every AI detection is reviewed by a human before anyone is notified.</p></div>;
export function Detect() {
  const [r, setR] = useState(null);
  const up = async e => { const f = new FormData(); f.append('file', e.target.files[0]); setR(await api('/detections', { method: 'POST', body: f })); };
  return <div><h2 className="text-2xl font-bold">Helmet detection</h2><input type="file" accept="image/jpeg,image/png" onChange={up} className="my-3" />
    {r && <pre className="bg-gray-100 p-3 text-sm overflow-auto">{JSON.stringify(r, null, 2)}</pre>}</div>;
}
export function Assistant() {
  const [l, setL] = useState('en'), [q, setQ] = useState(''), [a, setA] = useState('');
  const ask = async () => { const r = await api('/assistant', { method: 'POST', body: JSON.stringify({ question: q, lang: l }) }); setA(r.answer); speechSynthesis.speak(new SpeechSynthesisUtterance(r.answer)); };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Civic assistant</h2>
    <select value={l} onChange={e => setL(e.target.value)} className="border p-1"><option value="en">English</option><option value="hi">हिन्दी</option><option value="te">తెలుగు</option></select>
    <input value={q} onChange={e => setQ(e.target.value)} className="border p-2 w-full" placeholder="Ask a question" /><button onClick={ask} className="bg-teal text-white px-4 py-2">Ask</button><p>{a}</p></div>;
}
export function Dashboard() { const [n, setN] = useState(null); if (!n) api('/notifications').then(setN); return <div><h2 className="text-2xl font-bold">My notifications</h2>{Array.isArray(n) && n.map((x, i) => <p key={i} className="border p-2 my-2">{x}</p>)}</div>; }
export function Report() {
  const [k, setK] = useState('garbage'), [d, setD] = useState(''), [m, setM] = useState('');
  const go = async () => { const r = await api('/reports', { method: 'POST', body: JSON.stringify({ kind: k, description: d }) }); setM('Report #' + r.id + ' submitted'); };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Report a civic issue</h2><select value={k} onChange={e => setK(e.target.value)} className="border p-1"><option>garbage</option><option>damaged road</option><option>water pollution</option><option>streetlight</option></select>
    <textarea value={d} onChange={e => setD(e.target.value)} className="border w-full p-2" /><button onClick={go} className="bg-teal text-white px-4 py-2">Submit</button><p>{m}</p></div>;
}
export function Admin() { const [s, setS] = useState(null); if (!s) api('/admin/stats').then(setS); return <div><h2 className="text-2xl font-bold">Admin</h2><pre>{JSON.stringify(s, null, 2)}</pre></div>; }
