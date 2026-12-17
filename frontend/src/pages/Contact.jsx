import { useState } from 'react';
import { Mail, Send, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { Card, Button, Input, Textarea, PageHeader, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Contact() {
  const t = T[lang()] || T.en;
  const cp = t.contactPage;

  const [form, setForm] = useState({ email: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = async e => {
    e.preventDefault();
    const res = await api('/support', { method: 'POST', body: JSON.stringify(form) });
    if (res.ok) {
      setSent(true);
      setForm({ email: '', message: '' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <PageHeader title={cp.title} subtitle={cp.sub} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-teal" />
            <h2 className="text-lg font-bold text-navy">{cp.sendTitle}</h2>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Input label={cp.yourEmail} type="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <Textarea label={cp.msgLabel} required rows={4} placeholder={cp.msgPh} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
            {sent && <AlertBox tone="success">{cp.sentMsg}</AlertBox>}
            <Button type="submit" variant="primary" className="w-full"><Send className="w-4 h-4" /> {cp.sendBtn}</Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-navy" />
            <h2 className="text-lg font-bold text-navy">Agentix Labs</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>{cp.supportEmail}</strong> support@agentixlabs.example
          </p>
          <div className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-200">
            <p>{cp.privacyNote}</p>
            <p>{cp.termsNote}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
