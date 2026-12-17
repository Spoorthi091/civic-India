import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, CheckCircle2, XCircle, Eye, FileCheck, Bell, ClipboardList, Scale } from 'lucide-react';
import { api, API_BASE } from '../services/api';
import { Card, Badge, Button, Input, PageHeader, StatCard, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Admin() {
  const t = T[lang()] || T.en;
  const ap = t.adminPage;

  const [tab, setTab] = useState('queue');
  const [overview, setOverview] = useState(null);
  const [queue, setQueue] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [reports, setReports] = useState([]);
  const [rules, setRules] = useState([]);
  const [audit, setAudit] = useState([]);
  const [emailMap, setEmailMap] = useState({});
  const [evidence, setEvidence] = useState(null);
  const [msg, setMsg] = useState('');

  const [ruleForm, setRuleForm] = useState({
    id: null,
    category: 'helmet',
    title: 'Riding without a helmet',
    description: '',
    law: 'Motor Vehicles Act, 1988',
    section: '',
    penalty: '',
    jurisdiction: 'India (Central)',
    source_url: 'https://parivahan.gov.in',
    last_verified: new Date().toISOString().slice(0, 10),
  });

  const load = () => {
    api('/admin/overview').then(setOverview);
    api('/admin/queue').then(x => Array.isArray(x) && setQueue(x));
    api('/appeals').then(x => Array.isArray(x) && setAppeals(x));
    api('/admin/reports').then(x => Array.isArray(x) && setReports(x));
    api('/rules').then(x => x?.rules && setRules(x.rules));
    api('/admin/audit').then(x => Array.isArray(x) && setAudit(x));
  };

  useEffect(load, []);

  const viewEvidence = async d => {
    const r = await fetch(`${API_BASE}/admin/evidence/${d.id}`, {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
    });
    if (r.ok) {
      setEvidence({ id: d.id, url: URL.createObjectURL(await r.blob()), boxes: d.bounding_boxes || [] });
    }
  };

  const decide = async (id, verified) => {
    const res = await api(`/detections/${id}/decision`, {
      method: 'POST',
      body: JSON.stringify({
        verified,
        user_email: emailMap[id] || null,
        note: verified ? 'Verified by authorized reviewer' : 'Rejected by reviewer',
      }),
    });
    setMsg(`#${id} → ${res.status}`);
    load();
  };

  const resolveAppeal = async (id, upheld) => {
    await api(`/appeals/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify({
        upheld,
        decision: upheld ? 'Appeal accepted; notice reversed.' : 'Appeal rejected after review.',
      }),
    });
    setMsg(`#${id} ✓`);
    load();
  };

  const updateReport = async (id, status) => {
    await api(`/admin/reports/${id}/${status}`, { method: 'POST' });
    load();
  };

  const saveRule = async e => {
    e.preventDefault();
    const endpoint = ruleForm.id ? `/admin/rules/${ruleForm.id}` : '/admin/rules';
    const method = ruleForm.id ? 'PUT' : 'POST';
    const res = await api(endpoint, { method, body: JSON.stringify({ ...ruleForm, status: 'VERIFIED' }) });
    if (res.id) {
      setMsg(`#${res.id} ✓`);
      load();
    } else {
      setMsg(res.detail || 'Error');
    }
  };

  if (!overview || overview.detail) {
    return <AlertBox tone="danger" title={ap.staffReq}>{ap.staffDesc}</AlertBox>;
  }

  const chartData = [
    { name: 'Pending', count: overview.pending },
    { name: 'Verified', count: overview.verified },
    { name: 'Rejected', count: overview.rejected },
  ];

  const tabs = [
    ['queue', `${ap.tabs[0]} (${overview.pending})`],
    ['appeals', `${ap.tabs[1]} (${overview.appeals})`],
    ['reports', `${ap.tabs[2]} (${overview.reports})`],
    ['rules', ap.tabs[3]],
    ['audit', ap.tabs[4]],
  ];

  return (
    <div className="space-y-8">
      <PageHeader title={ap.title} subtitle={ap.sub} badge={<Badge tone="navy">{ap.badge}</Badge>} />

      {msg && <AlertBox tone="info">{msg}</AlertBox>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={ap.kpis[0]} value={overview.total} icon={FileCheck} tone="navy" />
        <StatCard label={ap.kpis[1]} value={overview.pending} icon={ShieldAlert} tone="teal" />
        <StatCard label={ap.kpis[2]} value={overview.notifications} icon={Bell} tone="navy" />
        <StatCard label={ap.kpis[3]} value={overview.appeals} icon={Scale} tone="teal" />
      </div>

      <Card className="p-6">
        <h3 className="text-sm font-bold text-navy mb-4">{ap.chartTitle}</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#13A89E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === id ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {queue.length === 0 ? (
              <Card className="p-8 text-center text-sm text-slate-500">{ap.emptyQueue}</Card>
            ) : (
              queue.map(d => (
                <Card key={d.id} className="p-5 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy">#{d.id} • {d.category}</span>
                      <Badge tone={d.status === 'verified' ? 'green' : d.status === 'rejected' ? 'red' : 'amber'}>{d.status}</Badge>
                    </div>
                    <span className="text-xs text-slate-500">{Math.round((d.confidence || 0) * 100)}% • {d.created.slice(0, 19)}</span>
                  </div>
                  <p className="text-sm text-slate-600">{d.note}</p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {d.has_evidence && (
                      <Button variant="outline" className="text-xs py-1.5" onClick={() => viewEvidence(d)}>
                        <Eye className="w-3.5 h-3.5" /> {ap.viewEvidence}
                      </Button>
                    )}
                    {d.status === 'pending' && (
                      <>
                        <input
                          type="email"
                          placeholder={ap.citizenEmailPh}
                          value={emailMap[d.id] || ''}
                          onChange={e => setEmailMap({ ...emailMap, [d.id]: e.target.value })}
                          className="flex-1 min-w-[220px] px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-teal"
                        />
                        <Button variant="primary" className="text-xs py-1.5" onClick={() => decide(d.id, true)}>
                          <CheckCircle2 className="w-3.5 h-3.5" /> {ap.verifyNotify}
                        </Button>
                        <Button variant="danger" className="text-xs py-1.5" onClick={() => decide(d.id, false)}>
                          <XCircle className="w-3.5 h-3.5" /> {ap.reject}
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>

          <Card className="p-5 space-y-3 h-fit">
            <h3 className="font-bold text-navy text-sm">{ap.inspector}</h3>
            {evidence ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <img src={evidence.url} alt="Evidence" className="w-full max-h-72 object-contain mx-auto" />
                {evidence.boxes.map((b, i) => {
                  if (!b.bbox_pct) return null;
                  const [x, y, w, h] = b.bbox_pct;
                  return (
                    <div key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} className={`absolute border-2 ${b.violation ? 'border-rose-500' : 'border-teal'}`}>
                      <span className={`absolute -top-5 left-0 px-1 text-[10px] text-white ${b.violation ? 'bg-rose-600' : 'bg-navy'}`}>{b.label}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-12 text-center border border-dashed border-slate-200 rounded-xl">{ap.inspectorEmpty}</p>
            )}
          </Card>
        </div>
      )}

      {tab === 'appeals' && (
        <div className="space-y-3">
          {appeals.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">{ap.noAppeals}</Card>
          ) : (
            appeals.map(a => (
              <Card key={a.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy text-sm">#{a.id} • #{a.detection_id}</span>
                    <Badge tone={a.status === 'accepted' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{a.reason}</p>
                </div>
                {a.status === 'open' && (
                  <div className="flex gap-2">
                    <Button variant="primary" className="text-xs py-1.5" onClick={() => resolveAppeal(a.id, true)}>{ap.acceptAppeal}</Button>
                    <Button variant="danger" className="text-xs py-1.5" onClick={() => resolveAppeal(a.id, false)}>{ap.rejectAppeal}</Button>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map(r => (
            <Card key={r.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-navy text-sm capitalize">#{r.id} • {r.kind}</span>
                  <Badge tone={r.status === 'resolved' ? 'green' : r.status === 'in_progress' ? 'teal' : 'amber'}>{r.status}</Badge>
                </div>
                <p className="text-sm text-slate-600 mt-1">{r.description}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="text-xs py-1.5" onClick={() => updateReport(r.id, 'in_progress')}>{ap.inProgress}</Button>
                <Button variant="primary" className="text-xs py-1.5" onClick={() => updateReport(r.id, 'resolved')}>{ap.resolve}</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-navy">{ap.verifyRuleTitle}</h3>
            <form onSubmit={saveRule} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input label={t.home.catLabel} value={ruleForm.category} onChange={e => setRuleForm({ ...ruleForm, category: e.target.value })} />
                <Input label={t.home.violName} value={ruleForm.title} onChange={e => setRuleForm({ ...ruleForm, title: e.target.value })} />
              </div>
              <Input label={t.rulesPage.fLaw} value={ruleForm.law} onChange={e => setRuleForm({ ...ruleForm, law: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label={t.rulesPage.fSection} required value={ruleForm.section} onChange={e => setRuleForm({ ...ruleForm, section: e.target.value })} />
                <Input label={t.rulesPage.fFine} required value={ruleForm.penalty} onChange={e => setRuleForm({ ...ruleForm, penalty: e.target.value })} />
              </div>
              <Input label={t.rulesPage.fSource} required value={ruleForm.source_url} onChange={e => setRuleForm({ ...ruleForm, source_url: e.target.value })} />
              <Button type="submit" variant="primary">{ap.saveRule}</Button>
            </form>
          </Card>

          <Card className="p-6 space-y-3">
            <h3 className="font-bold text-navy">{ap.existingRulesTitle}</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {rules.map(r => (
                <button
                  key={r.id}
                  onClick={() => setRuleForm({ ...r, source_url: r.source_url || 'https://parivahan.gov.in', last_verified: new Date().toISOString().slice(0, 10) })}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-teal transition flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-sm text-navy">{r.title || r.category}</p>
                    <p className="text-xs text-slate-500">{r.law}</p>
                  </div>
                  <Badge tone={r.status === 'VERIFIED' ? 'green' : 'amber'}>{r.status}</Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'audit' && (
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-teal" />
            <h3 className="font-bold text-navy">{ap.auditTitle}</h3>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {audit.map(a => (
              <div key={a.id} className="py-2.5 flex justify-between text-slate-600">
                <span><strong>#{a.actor}</strong> — {a.action}</span>
                <span>{a.created.slice(0, 19)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
