import { useState } from 'react';
import { Send, Mic, Volume2, Bot } from 'lucide-react';
import { api } from '../services/api';
import { T, SPEECH, lang } from '../utils/i18n';
import { Card, Badge, Button, PageHeader } from '../components/UI';

export default function Assistant() {
  const [q, setQ] = useState('');
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const l = lang();
  const t = T[l] || T.en;
  const ap = t.assistantPage;

  const speakText = text => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = SPEECH[l] || 'en-IN';
      window.speechSynthesis.speak(u);
    }
  };

  const ask = async text => {
    const query = (text || q).trim();
    if (!query) return;
    setQ('');
    setLoading(true);
    const r = await api('/assistant', { method: 'POST', body: JSON.stringify({ question: query, lang: l }) });
    setLoading(false);
    const answer = r.answer || '...';
    setLog(prev => [...prev, { q: query, a: answer }]);
  };

  const listen = () => {
    const S = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!S) return alert('Voice input is not supported in this browser.');
    const s = new S();
    s.lang = SPEECH[l] || 'en-IN';
    s.onresult = e => ask(e.results[0][0].transcript);
    s.start();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader title={t.Assistant} subtitle={ap.sub} badge={<Badge tone="teal">EN • HI • TE</Badge>} />

      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {ap.prompts.map(p => (
            <button
              key={p}
              onClick={() => ask(p)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-teal-soft hover:text-teal-dark text-navy transition"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="space-y-4 min-h-[260px] max-h-[420px] overflow-y-auto p-4 rounded-xl bg-slate-50 border border-slate-200">
          {log.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <Bot className="w-8 h-8 mx-auto text-teal" />
              <p className="text-sm">{ap.empty}</p>
            </div>
          ) : (
            log.map((m, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-end">
                  <div className="bg-navy text-white px-4 py-2.5 rounded-2xl rounded-br-sm text-sm max-w-[85%]">{m.q}</div>
                </div>
                <div className="flex justify-start items-start gap-2">
                  <div className="bg-white border border-slate-200 text-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm text-sm max-w-[85%] shadow-sm space-y-2">
                    <p>{m.a}</p>
                    <button onClick={() => speakText(m.a)} className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-dark hover:underline">
                      <Volume2 className="w-3.5 h-3.5" /> {ap.listen}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          {loading && <p className="text-xs text-slate-500">{ap.thinking}</p>}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
            value={q}
            placeholder={t.ph}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
          />
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => ask()} disabled={!q.trim() || loading}>
              <Send className="w-4 h-4" /> {t.ask}
            </Button>
            <Button variant="outline" onClick={listen}>
              <Mic className="w-4 h-4" /> {t.speak}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
