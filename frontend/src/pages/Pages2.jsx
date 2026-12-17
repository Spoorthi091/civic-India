import { useState, useEffect, useRef } from 'react'; import { api } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
const B = 'http://localhost:8000/api';
const Btn = p => <button {...p} className="bg-teal text-white px-4 py-2 rounded disabled:opacity-50 " />;
const In = p => <input {...p} className="border p-2 w-full rounded" />;
export function Auth() {
  const [m, setM] = useState('login'), [f, setF] = useState({ email: '', password: '', role: 'citizen', consent: false }), [msg, setMsg] = useState('');
  const go = async () => {
    if (m === 'register') { const r = await api('/auth/register', { method: 'POST', body: JSON.stringify(f) }); if (!r.id) return setMsg(r.detail || 'Failed'); }
    const r = await api('/auth/login', { method: 'POST', body: JSON.stringify(f) });
    if (r.token) { localStorage.token = r.token; localStorage.role = r.role; location.href = '/dashboard'; } else setMsg(r.detail || 'Failed');
  };
  return <div className="max-w-sm space-y-3"><h2 className="text-2xl font-bold">{m === 'login' ? 'Log in' : 'Create account'}</h2>
    <In placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /><In type="password" placeholder="Password (8+ characters)" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
    {m === 'register' && <><select className="border p-2" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}><option value="citizen">Citizen</option><option value="parent">Parent</option></select>
      <label className="block text-sm"><input type="checkbox" onChange={e => setF({ ...f, consent: e.target.checked })} /> I consent to receive verified safety notices</label></>}
    <Btn onClick={go}>{m === 'login' ? 'Log in' : 'Register'}</Btn> <button className="underline" onClick={() => setM(m === 'login' ? 'register' : 'login')}>{m === 'login' ? 'New here? Register' : 'Have an account? Log in'}</button><p className="text-red-700">{msg}</p></div>;
}
export const About = () => <div className="space-y-3"><h2 className="text-2xl font-bold">About CivicGuard AI</h2>
  <p>Lack of civic sense causes road deaths, littering and damage to public property. CivicGuard AI helps people understand rules and act responsibly.</p>
  <p><b>Mission:</b> detect the mistake, educate the citizen, build a responsible India.</p>
  <p><b>Safeguards:</b> no facial recognition, no automatic punishment, human verification before any notice, consent-based notifications, appeals.</p></div>;
export function Detect() {
  const [r, setR] = useState(null), [cam, setCam] = useState(false), v = useRef(), cv = useRef();
  const send = async blob => { const f = new FormData(); f.append('file', blob, 'e.jpg'); setR(await api('/detections', { method: 'POST', body: f })); };
  const start = async () => { try { v.current.srcObject = await navigator.mediaDevices.getUserMedia({ video: true }); setCam(true); } catch { setR({ error: 'camera_denied', message: 'Allow camera access or upload an image.' }); } };
  const snap = () => { cv.current.width = v.current.videoWidth; cv.current.height = v.current.videoHeight; cv.current.getContext('2d').drawImage(v.current, 0, 0); cv.current.toBlob(send, 'image/jpeg'); };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Helmet detection</h2><p className="text-sm">Needs login. Results are predictions and stay pending until a human verifies them.</p>
    <div><label>Image: <input type="file" accept="image/jpeg,image/png" onChange={e => send(e.target.files[0])} /></label></div><div><label>Video: <input type="file" accept="video/mp4,video/webm" onChange={async e => { const f = new FormData(); f.append("file", e.target.files[0]); setR(await api("/detections/video", { method: "POST", body: f })); }} /></label></div><div><Btn onClick={start}>Use camera</Btn> {cam && <Btn onClick={snap}>Capture and analyse</Btn>}</div>
    <video ref={v} autoPlay playsInline className={cam ? 'w-full max-w-md' : 'hidden'} /><canvas ref={cv} className="hidden" />
    {r && <div className="border p-3">{r.error ? <p className="text-red-700">{r.message || r.detail || r.error}</p> : <><p><b>Status:</b> {r.status} | <b>Source:</b> {r.source || 'model'} | <b>Confidence:</b> {Math.round((r.confidence || 0) * 100)}%</p><p>{r.summary}</p></>}</div>}</div>;
}
const Q = [['Should you wear a helmet on a two-wheeler?', ['Always', 'Only on highways'], 0], ['Where should garbage go?', ['In a bin', 'In the river'], 0], ['Emergency number in India?', ['112', '000'], 0]];
export function Education() {
  const [a, setA] = useState({}), [done, setDone] = useState(null);
  const submit = async () => { const s = Q.filter((q, i) => a[i] === q[2]).length; setDone(s); if (localStorage.token) api('/progress', { method: 'POST', body: JSON.stringify({ topic: 'basics', score: s }) }); };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Civic education</h2><p>Topics: road safety, public cleanliness, social manners, river and water safety, public property, respect for elders.</p>
    {Q.map((q, i) => <div key={i} className="border p-3"><p>{q[0]}</p>{q[1].map((o, j) => <label key={j} className="block"><input type="radio" name={'q' + i} onChange={() => setA({ ...a, [i]: j })} /> {o}</label>)}</div>)}
    <Btn onClick={submit}>Check answers</Btn>{done !== null && <p>Score: {done}/{Q.length}{localStorage.token ? ' (saved)' : ' (log in to save)'}</p>}</div>;
}
export function Dashboard() {
  const [n, setN] = useState([]), [p, setP] = useState([]);
  useEffect(() => { api('/notifications').then(x => Array.isArray(x) && setN(x)); api('/progress').then(x => Array.isArray(x) && setP(x)); }, []);
  if (!localStorage.token) return <p>Please <a className="underline" href="/login">log in</a>.</p>;
  return <div className="space-y-3"><h2 className="text-2xl font-bold">My dashboard</h2><p>Role: {localStorage.role}. Quizzes taken: {p.length}. {p.length >= 1 && 'Badge: Civic Learner'}</p>
    <button className="underline" onClick={() => { localStorage.clear(); location.href = '/'; }}>Log out</button><h3 className="font-bold">Notifications</h3>{n.length === 0 && <p>No notifications yet.</p>}{n.map((x, i) => <p key={i} className="border p-2">{x}</p>)}</div>;
}
export function History() {
  const [d, setD] = useState([]), [m, setM] = useState('');
  const load = () => api('/my/notices').then(x => Array.isArray(x) && setD(x)); useEffect(() => { load(); }, []);
  const appeal = async id => { const reason = prompt('Why do you dispute this notice?'); if (reason) { await api(`/detections/${id}/appeal`, { method: 'POST', body: JSON.stringify({ reason }) }); setM('Appeal submitted'); } };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Violation history</h2><p>{m}</p>{d.length === 0 && <p>No verified notices.</p>}
    {d.map(x => <div key={x.id} className="border p-3"><p><b>{x.category}</b> | {x.created} | {x.status}{x.source === 'demo-mock' && ' | DEMO record'}</p><p>{x.note}</p><Btn onClick={() => appeal(x.id)}>Dispute / appeal</Btn></div>)}</div>;
}
export function Report() {
  const [k, setK] = useState('garbage'), [d, setD] = useState(''), [loc, setLoc] = useState({}), [m, setM] = useState(''), [list, setL] = useState([]);
  const load = () => api('/reports').then(x => Array.isArray(x) && setL(x)); useEffect(() => { load(); }, []);
  const geo = () => navigator.geolocation.getCurrentPosition(p => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setM('Location denied'));
  const go = async () => { const r = await api('/reports', { method: 'POST', body: JSON.stringify({ kind: k, description: d, ...loc }) }); setM(r.id ? 'Report #' + r.id + ' submitted' : 'Log in first'); load(); };
  return <div className="space-y-3"><h2 className="text-2xl font-bold">Report a civic issue</h2><select value={k} onChange={e => setK(e.target.value)} className="border p-2"><option>garbage</option><option>damaged road</option><option>water pollution</option><option>broken streetlight</option><option>unsafe area</option><option>public property damage</option></select>
    <textarea value={d} onChange={e => setD(e.target.value)} className="border w-full p-2" placeholder="Describe the problem" /><Btn onClick={geo}>Use my location</Btn> {loc.lat && <span>{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</span>} <Btn onClick={go}>Submit</Btn><p>{m}</p>
    <h3 className="font-bold">Track my reports</h3>{list.map(r => <p key={r.id}>#{r.id} {r.kind}: {r.status}</p>)}</div>;
}
export function Admin() {
  const [o, setO] = useState(null), [q, setQ] = useState([]), [ap, setAp] = useState([]), [email, setE] = useState({}), [img, setImg] = useState(null);
  const load = () => { api('/admin/overview').then(setO); api('/admin/queue').then(x => Array.isArray(x) && setQ(x)); api('/appeals').then(x => Array.isArray(x) && setAp(x)); }; useEffect(load, []);
  const view = async id => { const r = await fetch(`${B}/admin/evidence/${id}`, { headers: { Authorization: 'Bearer ' + localStorage.token } }); setImg(URL.createObjectURL(await r.blob())); };
  const decide = async (id, verified) => { await api(`/detections/${id}/decision`, { method: 'POST', body: JSON.stringify({ verified, user_email: email[id] || null, note: verified ? 'verified by reviewer' : 'rejected' }) }); load(); };
  const resolve = async (id, upheld) => { await api(`/appeals/${id}/resolve`, { method: 'POST', body: JSON.stringify({ upheld, decision: upheld ? 'Appeal accepted' : 'Appeal rejected' }) }); load(); };
  if (!o || o.detail) return <p>Staff login required.</p>;
  const data = ['pending', 'verified', 'rejected'].map(k => ({ k, n: o[k] }));
  return <div className="space-y-4"><h2 className="text-2xl font-bold">Admin dashboard</h2><p>Total {o.total} | Notifications {o.notifications} | Reports {o.reports} | Quizzes {o.quizzes} | Appeals {o.appeals}</p>
    <div className="h-40"><ResponsiveContainer><BarChart data={data}><XAxis dataKey="k" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="n" fill="#13A89E" /></BarChart></ResponsiveContainer></div>
    <h3 className="font-bold">Detections</h3>{q.map(d => <div key={d.id} className="border p-2 space-y-1"><p>#{d.id} {d.category} | {Math.round(d.confidence * 100)}% | {d.status} | {d.source}</p>
      <Btn onClick={() => view(d.id)}>View evidence</Btn>{d.status === 'pending' && <><In placeholder="Registered citizen email (consented)" onChange={e => setE({ ...email, [d.id]: e.target.value })} /><Btn onClick={() => decide(d.id, true)}>Verify & notify</Btn> <Btn onClick={() => decide(d.id, false)}>Reject</Btn></>}</div>)}
    {img && <img src={img} className="max-w-sm" alt="evidence" />}<h3 className="font-bold">Appeals</h3>{ap.map(a => <p key={a.id}>#{a.id} detection {a.detection_id}: {a.reason} [{a.status}] {a.status === 'open' && <><Btn onClick={() => resolve(a.id, true)}>Accept</Btn> <Btn onClick={() => resolve(a.id, false)}>Reject</Btn></>}</p>)}</div>;
}
export function Rules() { const [r, setR] = useState(null); useEffect(() => { api('/rules').then(setR); }, []); return <div className="space-y-2"><h2 className="text-2xl font-bold">Rules and penalties</h2>{r && <p className="text-sm">{r.disclaimer}</p>}{r && r.rules.length === 0 && <p>No verified rules yet. An administrator adds rules only from official sources.</p>}{r && r.rules.map(x => <div key={x.id} className="border p-2"><b>{x.category}</b>: {x.law} {x.section}, penalty {x.penalty}. <a className="underline" href={x.source_url}>Source</a> (verified {x.last_verified})</div>)}</div>; }
export function Contact() {
  const [f, setF] = useState({ email: '', message: '' }), [m, setM] = useState('');
  return <div className="max-w-md space-y-3"><h2 className="text-2xl font-bold">Contact, support and feedback</h2><p>Email: support@agentixlabs.example (demo)</p><p><b>Privacy:</b> minimal data, no facial recognition, evidence access logged. <b>Terms:</b> educational use; not a legal notice.</p>
    <In placeholder="Your email" onChange={e => setF({ ...f, email: e.target.value })} /><textarea className="border w-full p-2" onChange={e => setF({ ...f, message: e.target.value })} /><Btn onClick={async () => { await api('/support', { method: 'POST', body: JSON.stringify(f) }); setM('Thanks, we received it.'); }}>Send</Btn><p>{m}</p></div>;
}
