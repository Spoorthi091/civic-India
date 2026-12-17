import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { api } from '../services/api';
import { Card, Button, Input, Select, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Auth() {
  const t = T[lang()] || T.en;
  const ap = t.authPage;

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    email: '',
    password: '',
    role: 'citizen',
    full_name: '',
    phone: '',
    vehicle_number: '',
    preferred_language: lang(),
    consent: true,
  });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setMsg('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const reg = await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
        if (!reg.id) {
          setMsg(reg.detail || 'Error');
          setLoading(false);
          return;
        }
      }
      const res = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      if (res.token) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);
        localStorage.setItem('email', res.email || form.email);
        localStorage.setItem('full_name', res.full_name || '');
        navigate(res.role === 'admin' || res.role === 'reviewer' ? '/admin' : '/dashboard');
        window.location.reload();
      } else {
        setMsg(res.detail || 'Error');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setMode('login');
    setForm(f => ({ ...f, email, password }));
    setMsg('');
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-navy text-teal mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-navy">{mode === 'login' ? ap.signInTitle : ap.regTitle}</h1>
        <p className="text-sm text-slate-600">{ap.sub}</p>
      </div>

      <Card className="p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
          <button type="button" onClick={() => { setMode('login'); setMsg(''); }} className={`py-2 rounded-md text-sm font-medium transition ${mode === 'login' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}>
            <LogIn className="w-4 h-4 inline mr-1.5" /> {ap.signInTab}
          </button>
          <button type="button" onClick={() => { setMode('register'); setMsg(''); }} className={`py-2 rounded-md text-sm font-medium transition ${mode === 'register' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}>
            <UserPlus className="w-4 h-4 inline mr-1.5" /> {ap.regTab}
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && <Input label={ap.fullName} value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />}
          <Input label={ap.email} type="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <Input label={ap.password} type="password" required placeholder={ap.pwPh} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label={ap.phone} placeholder="+91-9000000000" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                <Input label={ap.vehicle} placeholder="TS09AB1234" value={form.vehicle_number} onChange={e => setForm({ ...form, vehicle_number: e.target.value })} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label={ap.accType} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="citizen">{ap.citizen}</option>
                  <option value="parent">{ap.parent}</option>
                </Select>
                <Select label={ap.prefLang} value={form.preferred_language} onChange={e => setForm({ ...form, preferred_language: e.target.value })}>
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                  <option value="te">తెలుగు</option>
                </Select>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 cursor-pointer">
                <input type="checkbox" className="mt-0.5 accent-teal" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} />
                <span>{ap.consentText}</span>
              </label>
            </>
          )}

          {msg && <AlertBox tone="danger">{msg}</AlertBox>}

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? ap.wait : mode === 'login' ? ap.signInTab : ap.createAcc}
          </Button>
        </form>

        <div className="pt-4 border-t border-slate-200 space-y-2">
          <p className="text-xs font-medium text-slate-500 text-center">{ap.demoTitle}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" className="text-xs py-2" onClick={() => fillDemo('citizen@civicguard.in', 'Citizen@12345')}>{ap.demoCit}</Button>
            <Button type="button" variant="outline" className="text-xs py-2" onClick={() => fillDemo('admin@civicguard.in', 'Admin@12345')}>{ap.demoAdm}</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
