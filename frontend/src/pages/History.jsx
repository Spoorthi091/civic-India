import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Scale, MessageSquareWarning } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, PageHeader, Textarea, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function History() {
  const t = T[lang()] || T.en;
  const hp = t.historyPage;

  const [notices, setNotices] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');
  const token = localStorage.getItem('token');

  const load = () => {
    if (!token) return;
    api('/my/notices').then(x => Array.isArray(x) && setNotices(x));
    api('/my/appeals').then(x => Array.isArray(x) && setAppeals(x));
  };
  useEffect(load, [token]);

  const submitAppeal = async id => {
    if (!reason.trim()) return;
    const res = await api(`/detections/${id}/appeal`, { method: 'POST', body: JSON.stringify({ reason }) });
    if (res.id) {
      setMsg(`#${res.id} ✓`);
      setActiveId(null);
      setReason('');
      load();
    }
  };

  if (!token) {
    return (
      <AlertBox tone="warning" title={t.signInRequired}>
        {hp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
      </AlertBox>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title={hp.title} subtitle={hp.sub} />

      {msg && <AlertBox tone="success">{msg}</AlertBox>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-teal" />
            <h2 className="text-lg font-bold text-navy">{hp.noticesTitle}</h2>
          </div>

          {notices.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">{hp.noNotices}</p>
          ) : (
            <div className="space-y-3">
              {notices.map(x => (
                <div key={x.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-semibold text-navy capitalize">{hp.noticeWord} #{x.id} • {x.category}</span>
                    <div className="flex items-center gap-1.5">
                      {x.is_simulated && <Badge tone="amber">DEMO</Badge>}
                      <Badge tone="green">{x.status}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{x.created.slice(0, 19)}</p>
                  <p className="text-sm text-slate-700">{x.note}</p>

                  {activeId === x.id ? (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <Textarea label={hp.reasonLabel} rows={3} placeholder={hp.reasonPh} value={reason} onChange={e => setReason(e.target.value)} />
                      <div className="flex gap-2">
                        <Button variant="primary" onClick={() => submitAppeal(x.id)}>{hp.submitAppeal}</Button>
                        <Button variant="outline" onClick={() => { setActiveId(null); setReason(''); }}>{t.cancel}</Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="outline" className="text-xs py-1.5" onClick={() => setActiveId(x.id)}>
                      {hp.disputeBtn}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-navy" />
            <h2 className="text-lg font-bold text-navy">{hp.appealsTitle}</h2>
          </div>

          {appeals.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">{hp.noAppeals}</p>
          ) : (
            <div className="space-y-3">
              {appeals.map(a => (
                <div key={a.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-navy">{hp.appealWord} #{a.id} ({hp.noticeWord} #{a.detection_id})</span>
                    <Badge tone={a.status === 'accepted' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-700">{a.reason}</p>
                  {a.decision && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <strong>{hp.reviewerDecision}</strong> {a.decision}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
