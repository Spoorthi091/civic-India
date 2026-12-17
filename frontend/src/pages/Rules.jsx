import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale, ExternalLink, AlertTriangle, CheckCircle2, Search,
  PlusCircle, Edit3, Car, Leaf, Gavel, X
} from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, Input, Select, PageHeader, AlertBox } from '../components/UI';
import { T, lang, localizeRule } from '../utils/i18n';

const TRAFFIC_CATEGORIES = ['helmet', 'seatbelt', 'red_light', 'wrong_side', 'illegal_parking'];
const ENV_CATEGORIES = ['littering', 'public_property', 'water_pollution'];

const EMPTY_FORM = {
  id: null,
  category: 'helmet',
  title: '',
  fine_amount: '',
  additional_punishment: '',
  repeat_offense_penalty: '',
  law: 'Motor Vehicles Act, 1988',
  section: '',
  jurisdiction: 'India (Central / State-specific)',
  source_url: '',
  last_verified: new Date().toISOString().slice(0, 10),
  status: 'UNVERIFIED',
};

export default function Rules() {
  const l = lang();
  const t = T[l] || T.en;
  const rp = t.rulesPage;

  const [data, setData] = useState(null);
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const isAdmin = localStorage.getItem('role') === 'admin';

  const CATEGORY_OPTIONS = [
    { id: 'helmet', label: rp.catNames.helmet, group: 'traffic' },
    { id: 'seatbelt', label: rp.catNames.seatbelt, group: 'traffic' },
    { id: 'red_light', label: rp.catNames.red_light, group: 'traffic' },
    { id: 'wrong_side', label: rp.catNames.wrong_side, group: 'traffic' },
    { id: 'illegal_parking', label: rp.catNames.illegal_parking, group: 'traffic' },
    { id: 'littering', label: rp.catNames.littering, group: 'environment' },
    { id: 'public_property', label: rp.catNames.public_property, group: 'environment' },
    { id: 'water_pollution', label: rp.catNames.water_pollution, group: 'environment' },
  ];

  const FILTER_TABS = [
    { id: 'all', label: rp.allTab },
    { id: 'traffic', label: rp.trafficTab },
    { id: 'environment', label: rp.envTab },
    ...CATEGORY_OPTIONS.map(c => ({ id: c.id, label: c.label })),
  ];

  const load = () => {
    api('/rules').then(setData);
  };
  useEffect(load, []);

  const openAdd = () => {
    setErr('');
    setMsg('');
    setForm({ ...EMPTY_FORM, title: rp.catNames.helmet, last_verified: new Date().toISOString().slice(0, 10) });
    setShowForm(true);
  };

  const openEdit = r => {
    setErr('');
    setMsg('');
    setForm({
      id: r.id,
      category: r.category,
      title: r.title || rp.catNames[r.category] || r.category,
      fine_amount: r.status === 'VERIFIED' ? r.penalty || '' : '',
      additional_punishment: r.additional_punishment || '',
      repeat_offense_penalty: r.repeat_offense_penalty || '',
      law: r.law || '',
      section: r.section || '',
      jurisdiction: r.jurisdiction || 'India (Central)',
      source_url: r.source_url || '',
      last_verified: r.status === 'VERIFIED' && r.last_verified ? r.last_verified : new Date().toISOString().slice(0, 10),
      status: r.status || 'UNVERIFIED',
    });
    setShowForm(true);
  };

  const savePunishment = async e => {
    e.preventDefault();
    setErr('');
    setMsg('');

    const isVerified = form.status === 'VERIFIED';
    if (isVerified && !form.source_url.startsWith('https://')) {
      setErr(rp.errUrl);
      return;
    }

    const existingRule = (data?.rules || []).find(r => r.id === form.id || r.category === form.category);
    const targetId = form.id || existingRule?.id;

    const payload = {
      category: form.category,
      title: form.title || rp.catNames[form.category] || form.category,
      description: existingRule?.description || '',
      what_wrong: existingRule?.what_wrong || '',
      why_dangerous: existingRule?.why_dangerous || '',
      expected_behavior: existingRule?.expected_behavior || '',
      law: form.law,
      section: form.section || 'Subject to official verification',
      penalty: isVerified && form.fine_amount.trim()
        ? (form.fine_amount.trim().startsWith('₹') ? form.fine_amount.trim() : `₹${form.fine_amount.trim()}`)
        : 'Pending Official Verification',
      additional_punishment: form.additional_punishment || 'Disciplinary or legal action per applicable local/state law',
      repeat_offense_penalty: form.repeat_offense_penalty || 'Escalated penalty on repeat offence (Pending Official Verification)',
      jurisdiction: form.jurisdiction || 'India (Central)',
      source_url: form.source_url,
      last_verified: isVerified ? form.last_verified : 'Pending Official Verification',
      status: form.status,
    };

    const res = await api(targetId ? `/admin/rules/${targetId}` : '/admin/rules', {
      method: targetId ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });

    if (res.id) {
      setMsg(payload.title);
      setShowForm(false);
      load();
    } else {
      setErr(res.detail || 'Error');
    }
  };

  const allRules = (data?.rules || []).map(r => localizeRule(r, l));
  const filtered = allRules.filter(r => {
    const matchCat =
      cat === 'all' ||
      (cat === 'traffic' && TRAFFIC_CATEGORIES.includes(r.category)) ||
      (cat === 'environment' && ENV_CATEGORIES.includes(r.category)) ||
      r.category === cat;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (r.title || '').toLowerCase().includes(q) ||
      (r.jurisdiction || '').toLowerCase().includes(q) ||
      (r.law || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const trafficList = filtered.filter(r => TRAFFIC_CATEGORIES.includes(r.category));
  const envList = filtered.filter(r => ENV_CATEGORIES.includes(r.category));
  const otherList = filtered.filter(r => !TRAFFIC_CATEGORIES.includes(r.category) && !ENV_CATEGORIES.includes(r.category));

  const renderCard = r => {
    const verified = r.status === 'VERIFIED' && r.source_url;
    const isTraffic = TRAFFIC_CATEGORIES.includes(r.category);
    return (
      <Card key={r.id} className="p-6 space-y-4 flex flex-col justify-between">
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-teal shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-navy">{r.title || r.category}</h3>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                  {isTraffic ? rp.trafficBadge : rp.envBadge}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge tone={verified ? 'green' : 'amber'}>
                {verified ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                {verified ? rp.verifiedBadge : rp.pendingBadge}
              </Badge>
              {isAdmin && (
                <button
                  onClick={() => openEdit(r)}
                  className="p-1.5 rounded-lg border border-slate-200 hover:border-teal text-navy hover:text-teal-dark transition"
                  title={rp.formEditTitle}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5 text-sm text-slate-700">
            <p><strong>{rp.whatWrong}</strong> {r.what_wrong || r.description}</p>
            <p><strong>{rp.whyBad}</strong> {r.why_dangerous}</p>
            <p className="text-teal-dark"><strong>{rp.expected}</strong> {r.expected_behavior}</p>
          </div>

          <div className="rounded-xl border-2 border-orange-300 bg-orange-50/90 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-orange-900 uppercase">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                {rp.boxTitle}
              </span>
              <span className="text-[11px] font-semibold text-orange-800">
                {verified ? rp.boxVerified : rp.boxPending}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-800 pt-1">
              <p>
                <strong>{rp.fineAmount}</strong>{' '}
                <span className={verified ? 'font-bold text-rose-800' : 'font-semibold text-orange-900'}>
                  {r.penalty}
                </span>
              </p>
              <p><strong>{rp.addPunish}</strong> <span>{r.additional_punishment}</span></p>
              <p><strong>{rp.repeatPen}</strong> <span>{r.repeat_offense_penalty}</span></p>
              <p>
                <strong>{rp.verStatus}</strong>{' '}
                <span className={verified ? 'text-emerald-800 font-semibold' : 'text-orange-900 font-semibold'}>
                  {verified ? rp.statusVerified : rp.statusPending}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-1 text-xs text-slate-700">
            <p><strong>{rp.legalProv}</strong> {r.law} — {r.section}</p>
            <p><strong>{rp.jurisdiction}</strong> {r.jurisdiction}</p>
            <p><strong>{rp.lastVerified}</strong> {r.last_verified}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          {verified ? (
            <a href={r.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-teal-dark font-semibold hover:underline">
              {rp.officialSrc} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="text-slate-500">{rp.eduWarning}</span>
          )}
          <Link to="/history" className="text-navy font-medium hover:underline">{rp.disputeLink}</Link>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={rp.title}
        subtitle={rp.sub}
        badge={<Badge tone="navy">{rp.badge}</Badge>}
        action={
          isAdmin && (
            <Button variant="primary" onClick={openAdd}>
              <PlusCircle className="w-4 h-4" /> {rp.addBtn}
            </Button>
          )
        }
      />

      <AlertBox tone="info" title={rp.policyTitle}>{rp.policyDesc}</AlertBox>

      {msg && <AlertBox tone="success">{msg}</AlertBox>}

      {isAdmin && showForm && (
        <Card className="p-6 border-2 border-teal bg-white space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gavel className="w-5 h-5 text-teal" />
              <h2 className="text-lg font-bold text-navy">{form.id ? rp.formEditTitle : rp.formAddTitle}</h2>
            </div>
            <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={savePunishment} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Select
                label={rp.fCategory}
                value={form.category}
                onChange={e => {
                  const opt = CATEGORY_OPTIONS.find(c => c.id === e.target.value);
                  setForm({ ...form, category: e.target.value, title: opt?.label || e.target.value, id: null });
                }}
              >
                {CATEGORY_OPTIONS.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.label} ({c.group === 'traffic' ? rp.trafficTab : rp.envTab})
                  </option>
                ))}
              </Select>
              <Input label={rp.fFine} placeholder={rp.fFinePh} value={form.fine_amount} onChange={e => setForm({ ...form, fine_amount: e.target.value })} />
              <Select label={rp.fStatus} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="UNVERIFIED">{rp.fStatusPending}</option>
                <option value="VERIFIED">{rp.fStatusVerified}</option>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label={rp.fAddPunish} placeholder={rp.fAddPunishPh} value={form.additional_punishment} onChange={e => setForm({ ...form, additional_punishment: e.target.value })} />
              <Input label={rp.fRepeat} placeholder={rp.fRepeatPh} value={form.repeat_offense_penalty} onChange={e => setForm({ ...form, repeat_offense_penalty: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input label={rp.fLaw} value={form.law} onChange={e => setForm({ ...form, law: e.target.value })} />
              <Input label={rp.fSection} value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} />
              <Input label={rp.fJurisdiction} value={form.jurisdiction} onChange={e => setForm({ ...form, jurisdiction: e.target.value })} />
              <Input label={rp.fDate} type="date" value={form.last_verified} onChange={e => setForm({ ...form, last_verified: e.target.value })} />
            </div>

            <Input label={rp.fSource} placeholder="https://parivahan.gov.in/..." value={form.source_url} onChange={e => setForm({ ...form, source_url: e.target.value })} />

            {err && <AlertBox tone="danger">{err}</AlertBox>}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="primary">{rp.fSave}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t.cancel}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map(c => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                cat === c.id ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="w-full md:w-64 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={rp.searchPh}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
          />
        </div>
      </div>

      {trafficList.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-navy" />
            <h2 className="text-xl font-bold text-navy">{rp.trafficTab}</h2>
            <Badge tone="navy">{trafficList.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{trafficList.map(renderCard)}</div>
        </section>
      )}

      {envList.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-teal" />
            <h2 className="text-xl font-bold text-navy">{rp.envTab}</h2>
            <Badge tone="teal">{envList.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{envList.map(renderCard)}</div>
        </section>
      )}

      {otherList.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{otherList.map(renderCard)}</div>}
    </div>
  );
}
