import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Video, Camera, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { api } from '../services/api';
import { Card, Badge, Button, PageHeader, AlertBox } from '../components/UI';
import { T, lang } from '../utils/i18n';

export default function Detect() {
  const t = T[lang()] || T.en;
  const dp = t.detectPage;

  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cam, setCam] = useState(false);
  const [myList, setMyList] = useState([]);
  const videoRef = useRef();
  const canvasRef = useRef();
  const token = localStorage.getItem('token');

  const loadMine = () => {
    if (token) api('/detections/my').then(x => Array.isArray(x) && setMyList(x));
  };
  useEffect(loadMine, [token]);

  const sendImage = async file => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setResult(null);
    const f = new FormData();
    f.append('file', file, file.name || 'capture.jpg');
    const r = await api('/detections', { method: 'POST', body: f });
    setResult(r);
    setLoading(false);
    loadMine();
  };

  const sendVideo = async file => {
    if (!file) return;
    setPreview(null);
    setLoading(true);
    setResult(null);
    const f = new FormData();
    f.append('file', file);
    const r = await api('/detections/video', { method: 'POST', body: f });
    setResult(r);
    setLoading(false);
    loadMine();
  };

  const startCamera = async () => {
    try {
      videoRef.current.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
      setCam(true);
    } catch {
      setResult({ error: 'camera_denied', message: dp.authWarn });
    }
  };

  const snap = () => {
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    canvasRef.current.getContext('2d').drawImage(videoRef.current, 0, 0);
    canvasRef.current.toBlob(blob => sendImage(blob), 'image/jpeg');
  };

  const boxes = result?.detections || [];

  return (
    <div className="space-y-8">
      <PageHeader title={dp.title} subtitle={dp.sub} badge={<Badge tone="navy">{dp.badge}</Badge>} />

      {!token && (
        <AlertBox tone="warning" title={t.signInRequired}>
          {dp.authWarn} (<Link to="/login" className="underline font-semibold">{t.signInLink}</Link>)
        </AlertBox>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-5">
          <h2 className="text-lg font-bold text-navy">{dp.step1}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="border-2 border-dashed border-slate-300 hover:border-teal rounded-xl p-5 text-center cursor-pointer transition bg-slate-50/70">
              <Upload className="w-7 h-7 text-teal mx-auto mb-2" />
              <span className="block text-sm font-semibold text-navy">{dp.upImg}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{dp.upImgSub}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => sendImage(e.target.files[0])} disabled={!token || loading} />
            </label>

            <label className="border-2 border-dashed border-slate-300 hover:border-teal rounded-xl p-5 text-center cursor-pointer transition bg-slate-50/70">
              <Video className="w-7 h-7 text-navy mx-auto mb-2" />
              <span className="block text-sm font-semibold text-navy">{dp.upVid}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{dp.upVidSub}</span>
              <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={e => sendVideo(e.target.files[0])} disabled={!token || loading} />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={startCamera} disabled={!token}>
              <Camera className="w-4 h-4" /> {dp.useCam}
            </Button>
            {cam && (
              <Button type="button" variant="primary" onClick={snap} disabled={loading}>
                {dp.snap}
              </Button>
            )}
          </div>

          <video ref={videoRef} autoPlay playsInline className={cam ? 'w-full rounded-xl border border-slate-200' : 'hidden'} />
          <canvas ref={canvasRef} className="hidden" />

          <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-600 flex items-start gap-2.5 border border-slate-200">
            <Info className="w-4 h-4 text-teal shrink-0 mt-0.5" />
            <span>{dp.demoNote}</span>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">{dp.step2}</h2>
            {result && !result.error && (
              <Badge tone={result.is_simulated || result.source === 'demo-mock' ? 'amber' : 'teal'}>
                {result.is_simulated || result.source === 'demo-mock' ? dp.simBadge : dp.yoloBadge}
              </Badge>
            )}
          </div>

          {loading && <div className="py-12 text-center text-sm text-slate-500">{dp.analyzing}</div>}

          {!loading && !result && (
            <div className="py-12 text-center text-sm text-slate-400 border border-dashed border-slate-200 rounded-xl">
              {dp.empty}
            </div>
          )}

          {result?.error && <AlertBox tone="danger">{result.message || result.detail || result.error}</AlertBox>}

          {preview && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              <img src={preview} alt="Evidence" className="w-full max-h-80 object-contain mx-auto" />
              {boxes.map((b, i) => {
                if (!b.bbox_pct) return null;
                const [x, y, w, h] = b.bbox_pct;
                const isViol = b.violation;
                return (
                  <div key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} className={`absolute border-2 rounded ${isViol ? 'border-rose-500 bg-rose-500/10' : 'border-teal bg-teal/10'}`}>
                    <span className={`absolute -top-5 left-0 px-1.5 py-0.5 text-[10px] font-semibold text-white rounded whitespace-nowrap ${isViol ? 'bg-rose-600' : 'bg-navy'}`}>
                      {b.label} ({Math.round((b.confidence || 0) * 100)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {result && !result.error && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="block text-[11px] text-slate-500 uppercase">{dp.status}</span>
                  <span className="font-semibold text-sm text-navy capitalize">{result.status || 'pending'}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="block text-[11px] text-slate-500 uppercase">{dp.confidence}</span>
                  <span className="font-semibold text-sm text-navy">{Math.round((result.confidence || 0) * 100)}%</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="block text-[11px] text-slate-500 uppercase">{dp.recordId}</span>
                  <span className="font-semibold text-sm text-navy">#{result.id || '—'}</span>
                </div>
              </div>

              <AlertBox tone={result.violation ? 'warning' : 'success'}>
                <div className="flex items-start gap-2">
                  {result.violation ? <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> : <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{result.summary}</span>
                </div>
              </AlertBox>
            </div>
          )}
        </Card>
      </div>

      {myList.length > 0 && (
        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold text-navy">{dp.recent}</h3>
          <div className="divide-y divide-slate-100">
            {myList.slice(0, 5).map(item => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-navy">#{item.id} • {item.category}</span>
                  <span className="text-slate-500 ml-2 text-xs">{item.created.slice(0, 19)}</span>
                  <p className="text-xs text-slate-600 mt-0.5">{item.note}</p>
                </div>
                <div className="flex items-center gap-2">
                  {item.is_simulated && <Badge tone="amber">{dp.simShort}</Badge>}
                  <Badge tone={item.status === 'verified' ? 'green' : item.status === 'rejected' ? 'red' : 'navy'}>{item.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
