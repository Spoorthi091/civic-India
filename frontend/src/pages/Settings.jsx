import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, KeyRound } from 'lucide-react';
import { api } from '../services/api';
import { Card, Button, Input, PageHeader, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Settings() {
  const t = T[lang()] || T.en;
  const sp = t.settingsPage;

  const [prefs, setPrefs] = useState(null);
  const [pw, setPw] = useState({ current_password: '', new_password: '' });
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) api('/auth/me').then(setPrefs);
  }, [token]);

  const saveConsent = async e => {
    e.preventDefault();
    const res = await api('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({
        consent_notifications: prefs.consent_notifications,
        in_app_consent: prefs.in_app_consent,
        sms_consent: prefs.sms_consent,
        email_consent: prefs.email_consent,
      }),
    });
    if (res.ok) setMsg(sp.savedPrefs);
  };

  const changePw = async e => {
    e.preventDefault();
    const res = await api('/auth/change-password', { method: 'POST', body: JSON.stringify(pw) });
    if (res.ok) {
      setPwMsg(sp.pwUpdated);
      setPw({ current_password: '', new_password: '' });
    } else {
      setPwMsg(res.detail || 'Error');
    }
  };

  if (!token) {
    return (
      <AlertBox tone="warning" title={t.signInRequired}>
        {sp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
      </AlertBox>
    );
  }

  if (!prefs) return <p className="text-sm text-slate-500">{t.loading}</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <PageHeader title={sp.title} subtitle={sp.sub} />

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-teal" />
          <h2 className="text-lg font-bold text-navy">{sp.consentTitle}</h2>
        </div>

        <form onSubmit={saveConsent} className="space-y-3 text-sm">
          {sp.consents.map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <input type="checkbox" className="accent-teal w-4 h-4" checked={!!prefs[key]} onChange={e => setPrefs({ ...prefs, [key]: e.target.checked })} />
              <span className="text-slate-700 font-medium">{label}</span>
            </label>
          ))}

          {msg && <AlertBox tone="success">{msg}</AlertBox>}

          <Button type="submit" variant="primary">{sp.savePrefs}</Button>
        </form>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-navy" />
          <h2 className="text-lg font-bold text-navy">{sp.pwTitle}</h2>
        </div>
        <form onSubmit={changePw} className="space-y-4">
          <Input label={sp.curPw} type="password" required value={pw.current_password} onChange={e => setPw({ ...pw, current_password: e.target.value })} />
          <Input label={sp.newPw} type="password" required value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} />
          {pwMsg && <AlertBox tone="info">{pwMsg}</AlertBox>}
          <Button type="submit" variant="navy"><Lock className="w-4 h-4" /> {sp.updatePw}</Button>
        </form>
      </Card>
    </div>
  );
}
