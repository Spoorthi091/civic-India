import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Send, FileWarning } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, PageHeader, Select, Textarea, Input, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Report() {
  const t = T[lang()] || T.en;
  const rp = t.reportPage;

  const [kind, setKind] = useState('garbage');
  const [description, setDescription] = useState('');
  const [locationText, setLocationText] = useState('');
  const [loc, setLoc] = useState({});
  const [msg, setMsg] = useState('');
  const [list, setList] = useState([]);
  const token = localStorage.getItem('token');

  const load = () => {
    if (token) api('/reports').then(x => Array.isArray(x) && setList(x));
  };
  useEffect(load, [token]);

  const getLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      p => {
        setLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
        setMsg(`${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`);
      },
      () => setMsg(rp.locPh)
    );
  };

  const submit = async e => {
    e.preventDefault();
    if (!token) return setMsg(rp.authWarn);
    const r = await api('/reports', {
      method: 'POST',
      body: JSON.stringify({ kind, description, location_text: locationText, ...loc }),
    });
    if (r.id) {
      setMsg(`#${r.id} ✓`);
      setDescription('');
      setLocationText('');
      load();
    } else {
      setMsg(r.detail || 'Error');
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title={rp.title} subtitle={rp.sub} />

      {!token && (
        <AlertBox tone="warning" title={t.signInRequired}>
          {rp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
        </AlertBox>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileWarning className="w-5 h-5 text-teal" />
            <h2 className="text-lg font-bold text-navy">{rp.newTitle}</h2>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Select label={rp.catLabel} value={kind} onChange={e => setKind(e.target.value)}>
              {rp.cats.map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </Select>

            <Input label={rp.locLabel} placeholder={rp.locPh} value={locationText} onChange={e => setLocationText(e.target.value)} />
            <Textarea label={rp.descLabel} required rows={4} placeholder={rp.descPh} value={description} onChange={e => setDescription(e.target.value)} />

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" onClick={getLocation}>
                <MapPin className="w-4 h-4" /> {rp.gpsBtn}
              </Button>
              {loc.lat && <span className="text-xs text-teal-dark font-medium">{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</span>}
            </div>

            {msg && <AlertBox tone="info">{msg}</AlertBox>}

            <Button type="submit" variant="primary" className="w-full" disabled={!token}>
              <Send className="w-4 h-4" /> {rp.submitBtn}
            </Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy">{rp.trackTitle}</h2>
          {list.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center border border-dashed border-slate-200 rounded-xl">{rp.noReports}</p>
          ) : (
            <div className="space-y-3">
              {list.map(r => (
                <div key={r.id} className="border border-slate-200 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-navy capitalize">#{r.id} • {r.kind}</span>
                    <Badge tone={r.status === 'resolved' ? 'green' : r.status === 'in_progress' ? 'teal' : 'amber'}>
                      {r.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-700">{r.description}</p>
                  {r.location_text && <p className="text-xs text-slate-500">{rp.locationPrefix} {r.location_text}</p>}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
