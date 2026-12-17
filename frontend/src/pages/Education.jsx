import { useState } from 'react';
import { BookOpen, Award, CheckCircle2, Shield, Droplets, Trash2, Building2, Users } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, PageHeader, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

const TOPIC_ICONS = [Shield, Trash2, Droplets, Building2, Users];
const QUIZ_ANS = [0, 1, 0, 1];

export default function Education() {
  const t = T[lang()] || T.en;
  const ep = t.eduPage;

  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [saved, setSaved] = useState(false);

  const submit = async () => {
    const s = QUIZ_ANS.filter((ans, i) => answers[i] === ans).length;
    setScore(s);
    if (localStorage.getItem('token')) {
      const r = await api('/progress', { method: 'POST', body: JSON.stringify({ topic: 'civic-basics', score: s }) });
      if (r.ok) setSaved(true);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={ep.title}
        subtitle={ep.sub}
        badge={<Badge tone="teal"><BookOpen className="w-3.5 h-3.5" /> {ep.badge}</Badge>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {ep.topics.map(([title, text], idx) => {
          const Icon = TOPIC_ICONS[idx] || Shield;
          return (
            <Card key={title} className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-soft text-teal-dark flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
            </Card>
          );
        })}
      </div>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xl font-bold text-navy">{ep.quizTitle}</h2>
            <p className="text-sm text-slate-600">{ep.quizSub}</p>
          </div>
          {score !== null && (
            <Badge tone="green"><Award className="w-3.5 h-3.5" /> {ep.scoreLabel}: {score}/{ep.quiz.length}</Badge>
          )}
        </div>

        <div className="space-y-4">
          {ep.quiz.map(([q, opts], i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <p className="font-semibold text-sm text-navy">{i + 1}. {q}</p>
              <div className="space-y-1.5">
                {opts.map((opt, j) => (
                  <label key={j} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name={`q-${i}`}
                      className="accent-teal"
                      checked={answers[i] === j}
                      onChange={() => setAnswers({ ...answers, [i]: j })}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" onClick={submit}>
            <CheckCircle2 className="w-4 h-4" /> {ep.submitQuiz}
          </Button>
          {score !== null && (
            <AlertBox tone="success">
              <strong>{ep.scoreLabel}: {score}/{ep.quiz.length}</strong> — {saved ? ep.savedMsg : ep.loginMsg}
            </AlertBox>
          )}
        </div>
      </Card>
    </div>
  );
}
