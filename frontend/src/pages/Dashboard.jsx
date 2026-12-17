import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Award, FileText, CheckCircle2, Mail, MessageSquare, Smartphone, User, Lock } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, PageHeader, StatCard, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Dashboard() {
  const t = T[lang()] || T.en;
  const dp = t.dashboardPage;

  const [notifications, setNotifications] = useState([]);
  const [progress, setProgress] = useState([]);
  const [reports, setReports] = useState([]);
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role') || 'citizen';
  const email = localStorage.getItem('email') || '';

  const load = () => {
    if (!token) return;
    api('/notifications/history').then(x => Array.isArray(x) && setNotifications(x));
    api('/progress').then(x => Array.isArray(x) && setProgress(x));
    api('/reports').then(x => Array.isArray(x) && setReports(x));
  };

  useEffect(load, [token]);

  const markRead = async id => {
    await api(`/notifications/${id}/read`, { method: 'POST' });
    load();
  };

  if (!token) {
    return (
      <AlertBox tone="warning" title={t.signInRequired}>
        {dp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
      </AlertBox>
    );
  }

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title={dp.title}
        subtitle={`${dp.subPrefix} ${email} (${role})`}
        badge={progress.length > 0 ? <Badge tone="teal">{dp.badge}</Badge> : null}
        action={
          <div className="flex gap-2">
            <Link to="/profile"><Button variant="outline"><User className="w-4 h-4" /> {t.Profile}</Button></Link>
            <Link to="/settings"><Button variant="outline"><Lock className="w-4 h-4" /> {t.Settings}</Button></Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard label={dp.statNotes} value={notifications.length} icon={Bell} tone="teal" />
        <StatCard label={dp.statQuiz} value={progress.length} icon={Award} tone="navy" />
        <StatCard label={dp.statReports} value={reports.length} icon={FileText} tone="teal" />
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-navy">{dp.notesTitle}</h2>
            <p className="text-xs text-slate-500">{dp.notesSub}</p>
          </div>
          {unread > 0 && <Badge tone="amber">{unread} {dp.unread}</Badge>}
        </div>

        {notifications.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
            {dp.empty}
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map(n => (
              <div key={n.id} className={`rounded-xl border p-5 space-y-3 transition ${n.is_read ? 'bg-white border-slate-200' : 'bg-teal-soft/40 border-teal/30'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-navy text-sm">{n.title}</span>
                    <Badge tone={n.channel === 'in_app' ? 'teal' : 'navy'}>
                      {n.channel === 'sms' && <Smartphone className="w-3 h-3" />}
                      {n.channel === 'email' && <Mail className="w-3 h-3" />}
                      {n.channel === 'in_app' && <MessageSquare className="w-3 h-3" />}
                      {n.channel.toUpperCase()} ({n.delivery_status})
                    </Badge>
                    {!n.is_read && <Badge tone="amber">{dp.newTag}</Badge>}
                  </div>
                  <span className="text-xs text-slate-500">{n.created.slice(0, 19)}</span>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-lg border border-slate-200/80">
                  {n.body}
                </pre>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Link to="/history" className="text-xs font-semibold text-teal-dark hover:underline">{dp.disputeLink}</Link>
                  {!n.is_read && (
                    <Button variant="ghost" className="text-xs py-1.5 px-3" onClick={() => markRead(n.id)}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> {dp.markRead}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
