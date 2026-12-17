import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, Camera, Scale, MessageSquare, FileWarning, CheckCircle2,
  Eye, Bell, BookOpen, ArrowRight, AlertTriangle, PlusCircle, Gavel, Leaf, Car
} from 'lucide-react';
import { Card, Badge, Button, Input, Select } from '../components/UI';
import { T, lang } from '../utils/i18n';

const FEATURE_ICONS = [Camera, Scale, MessageSquare, FileWarning];
const WORKFLOW_ICONS = [Camera, Eye, Bell, BookOpen];

export default function Home() {
  const t = T[lang()] || T.en;
  const h = t.home;

  const [trafficRules, setTrafficRules] = useState(() =>
    h.trafficDefaults.map(([name, penalty, repeat, action]) => ({ name, penalty, repeat, action }))
  );
  const [envRules, setEnvRules] = useState(() =>
    h.envDefaults.map(([name, penalty, repeat, action]) => ({ name, penalty, repeat, action }))
  );
  const [newRule, setNewRule] = useState({ group: 'environment', name: '', penalty: '', repeat: '' });
  const [addedMsg, setAddedMsg] = useState('');

  const handleAddPunishment = e => {
    e.preventDefault();
    if (!newRule.name.trim()) return;
    const entry = {
      name: newRule.name.trim(),
      penalty: newRule.penalty.trim() || h.finePh,
      repeat: newRule.repeat.trim() || h.repPh,
      action: h.addedUnverified,
      custom: true,
    };
    if (newRule.group === 'traffic') {
      setTrafficRules(prev => [entry, ...prev]);
    } else {
      setEnvRules(prev => [entry, ...prev]);
    }
    setAddedMsg(`${entry.name} — ${h.addedUnverified}`);
    setNewRule({ group: newRule.group, name: '', penalty: '', repeat: '' });
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="bg-navy text-white rounded-2xl p-8 sm:p-12 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-teal">
            <ShieldCheck className="w-4 h-4" />
            <span>{h.heroBadge}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">{h.heroTitle}</h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">{h.heroDesc}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/detect">
              <Button variant="primary" className="px-6 py-3 text-base">
                {h.tryDetection} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/rules">
              <Button variant="outline" className="px-6 py-3 text-base !bg-white/10 !text-white !border-white/25 hover:!bg-white/20">
                {h.exploreRules}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-navy">{h.modulesTitle}</h2>
            <p className="text-sm text-slate-600">{h.modulesSub}</p>
          </div>
          <Badge tone="teal">EN • HI • TE</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {h.features.map((f, idx) => {
            const Icon = FEATURE_ICONS[idx] || Camera;
            return (
              <Link key={f.to} to={f.to} className="group">
                <Card className="p-6 h-full hover:border-teal/60 hover:shadow-md transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-soft text-teal-dark flex items-center justify-center group-hover:bg-teal group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-navy">{f.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-dark group-hover:translate-x-0.5 transition-transform">
                    {h.openModule} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Rules & Penalties Section */}
      <section id="rules-penalties" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-navy">{h.rpTitle}</h2>
            <p className="text-sm text-slate-600">{h.rpSub}</p>
          </div>
          <Link to="/rules">
            <Button variant="outline" className="text-xs">
              {h.rpViewAll} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Highlighted Punishment & Deterrence Warning Box */}
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/90 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-navy">{h.rpWarnTitle}</h3>
                <Badge tone="amber">{h.rpWarnBadge}</Badge>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{h.rpWarnDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {h.rpWarnCards.map(([title, desc]) => (
              <div key={title} className="bg-white rounded-xl p-3.5 border border-amber-200">
                <p className="text-xs font-bold text-navy uppercase tracking-wide">{title}</p>
                <p className="text-xs text-slate-600 mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Separate Traffic & Environmental Rules Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4 border-t-4 border-t-navy">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-navy/10 text-navy flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-navy">{h.trafficTitle}</h3>
                  <p className="text-xs text-slate-500">{h.trafficSub}</p>
                </div>
              </div>
              <Badge tone="navy">{trafficRules.length} {h.rulesCount}</Badge>
            </div>

            <div className="space-y-3">
              {trafficRules.map((r, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-navy">{r.name}</span>
                    {r.custom && <Badge tone="amber">{h.addedUnverified}</Badge>}
                  </div>
                  <p className="text-xs text-amber-900 font-medium">
                    <Gavel className="w-3.5 h-3.5 inline mr-1 text-amber-700" />
                    <strong>{h.fineLabel}</strong> {r.penalty}
                  </p>
                  <p className="text-xs text-slate-600"><strong>{h.repeatLabel}</strong> {r.repeat}</p>
                  <p className="text-xs text-slate-600"><strong>{h.actionLabel}</strong> {r.action}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-4 border-t-4 border-t-teal">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-teal-soft text-teal-dark flex items-center justify-center">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-navy">{h.envTitle}</h3>
                  <p className="text-xs text-slate-500">{h.envSub}</p>
                </div>
              </div>
              <Badge tone="teal">{envRules.length} {h.rulesCount}</Badge>
            </div>

            <div className="space-y-3">
              {envRules.map((r, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-navy">{r.name}</span>
                    {r.custom && <Badge tone="amber">{h.addedUnverified}</Badge>}
                  </div>
                  <p className="text-xs text-amber-900 font-medium">
                    <Gavel className="w-3.5 h-3.5 inline mr-1 text-amber-700" />
                    <strong>{h.fineLabel}</strong> {r.penalty}
                  </p>
                  <p className="text-xs text-slate-600"><strong>{h.repeatLabel}</strong> {r.repeat}</p>
                  <p className="text-xs text-slate-600"><strong>{h.actionLabel}</strong> {r.action}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Dedicated Add Punishment / Add Fine Box */}
        <Card className="p-6 border-2 border-navy/15 bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-navy text-teal flex items-center justify-center shrink-0">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-navy">{h.addTitle}</h3>
                <p className="text-xs text-slate-600">{h.addSub}</p>
              </div>
            </div>
            <Badge tone="neutral">{h.addPolicy}</Badge>
          </div>

          <form onSubmit={handleAddPunishment} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <Select
              label={h.catLabel}
              value={newRule.group}
              onChange={e => setNewRule({ ...newRule, group: e.target.value })}
            >
              <option value="environment">{h.catEnv}</option>
              <option value="traffic">{h.catTraffic}</option>
            </Select>
            <Input
              label={h.violName}
              required
              placeholder={h.violPh}
              value={newRule.name}
              onChange={e => setNewRule({ ...newRule, name: e.target.value })}
            />
            <Input
              label={h.fineInput}
              placeholder={h.finePh}
              value={newRule.penalty}
              onChange={e => setNewRule({ ...newRule, penalty: e.target.value })}
            />
            <Input
              label={h.repInput}
              placeholder={h.repPh}
              value={newRule.repeat}
              onChange={e => setNewRule({ ...newRule, repeat: e.target.value })}
            />
            <Button type="submit" variant="navy" className="w-full">
              <PlusCircle className="w-4 h-4" /> {h.addBtn}
            </Button>
          </form>

          {addedMsg && (
            <div className="text-xs font-medium text-teal-dark bg-teal-soft border border-teal/20 rounded-lg px-3.5 py-2.5">
              {addedMsg}
            </div>
          )}
        </Card>
      </section>

      {/* Workflow */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-navy">{h.wfTitle}</h2>
          <p className="text-sm text-slate-600">{h.wfSub}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {h.workflow.map(([step, title, desc], idx) => {
            const Icon = WORKFLOW_ICONS[idx] || Camera;
            return (
              <Card key={step} className="p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-teal-dark bg-teal-soft px-2.5 py-1 rounded-md">
                    {h.stepPrefix} {step}
                  </span>
                  <Icon className="w-5 h-5 text-navy/60" />
                </div>
                <h3 className="font-semibold text-navy">{title}</h3>
                <p className="text-sm text-slate-600">{desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Ethical Safeguards */}
      <Card className="p-6 sm:p-8 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {h.safeguards.map(([title, desc]) => (
            <div key={title} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-navy text-sm">{title}</h4>
                <p className="text-xs text-slate-600 mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
