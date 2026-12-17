import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Save } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, Input, Select, PageHeader, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Profile() {
  const t = T[lang()] || T.en;
  const pp = t.profilePage;

  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) api('/auth/me').then(setForm);
  }, [token]);

  const save = async e => {
    e.preventDefault();
    const res = await api('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({
        full_name: form.full_name,
        phone: form.phone,
        vehicle_number: form.vehicle_number,
        preferred_language: form.preferred_language,
      }),
    });
    if (res.ok) {
      localStorage.setItem('lang', form.preferred_language || 'en');
      setMsg(pp.saved);
    }
  };

  if (!token) {
    return (
      <AlertBox tone="warning" title={t.signInRequired}>
        {pp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
      </AlertBox>
    );
  }

  if (!form) return <p className="text-sm text-slate-500">{t.loading}</p>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title={pp.title} subtitle={pp.sub} badge={<Badge tone="navy" className="capitalize">{form.role}</Badge>} />

      <Card className="p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-full bg-navy text-white flex items-center justify-center"><User className="w-6 h-6" /></div>
          <div>
            <p className="font-bold text-navy">{form.full_name || form.email}</p>
            <p className="text-xs text-slate-500">{form.email}</p>
          </div>
        </div>

        <form onSubmit={save} className="space-y-4">
          <Input label={pp.fullName} value={form.full_name || ''} onChange={e => setForm({ ...form, full_name: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label={pp.phone} placeholder="+91-9000000000" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <Input label={pp.vehicle} placeholder="TS09AB1234" value={form.vehicle_number || ''} onChange={e => setForm({ ...form, vehicle_number: e.target.value })} />
          </div>
          <Select label={pp.prefLang} value={form.preferred_language || 'en'} onChange={e => setForm({ ...form, preferred_language: e.target.value })}>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
          </Select>

          {msg && <AlertBox tone="success">{msg}</AlertBox>}

          <Button type="submit" variant="primary"><Save className="w-4 h-4" /> {pp.saveBtn}</Button>
        </form>
      </Card>
    </div>
  );
}
