import { ShieldCheck, Eye, Scale, Users, HeartHandshake } from 'lucide-react';
import { Card, PageHeader, Badge } from '../components/UI';
import { T, lang } from '../utils/i18n';

const CARD_ICONS = [Eye, Scale, Users];

export default function About() {
  const t = T[lang()] || T.en;
  const ap = t.aboutPage;

  return (
    <div className="space-y-8">
      <PageHeader title={ap.title} subtitle={ap.sub} badge={<Badge tone="teal">Agentix Labs</Badge>} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-soft text-teal-dark flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-navy">{ap.whyTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{ap.whyP1}</p>
          <p className="text-sm text-slate-700 font-semibold leading-relaxed">{ap.whyP2}</p>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-navy/10 text-navy flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-navy">{ap.safeTitle}</h2>
          <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
            {ap.safeguards.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {ap.cards.map(([title, desc], idx) => {
          const Icon = CARD_ICONS[idx] || Eye;
          return (
            <Card key={title} className="p-5 space-y-2">
              <Icon className="w-5 h-5 text-teal" />
              <h3 className="font-semibold text-navy">{title}</h3>
              <p className="text-xs text-slate-600">{desc}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
