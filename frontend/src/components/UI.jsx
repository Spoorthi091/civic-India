import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200/90 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    teal: 'bg-teal-soft text-teal-dark border-teal/20',
    navy: 'bg-navy/10 text-navy border-navy/20',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    red: 'bg-rose-50 text-rose-800 border-rose-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-teal hover:bg-teal-dark text-white shadow-sm',
    navy: 'bg-navy hover:bg-navy-light text-white shadow-sm',
    outline: 'bg-white hover:bg-slate-50 text-navy border border-slate-300',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm',
    ghost: 'bg-transparent hover:bg-slate-100 text-navy',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${className}`}
    >
      {children}
    </button>
  );
}

export function Input({ label, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-medium text-slate-700">{label}</span>}
      <input
        {...props}
        className={`w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition ${className}`}
      />
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-medium text-slate-700">{label}</span>}
      <select
        {...props}
        className={`w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-navy focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition ${className}`}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-medium text-slate-700">{label}</span>}
      <textarea
        {...props}
        className={`w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition ${className}`}
      />
    </label>
  );
}

export function PageHeader({ title, subtitle, badge, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = 'teal' }) {
  const iconBg = tone === 'navy' ? 'bg-navy/10 text-navy' : 'bg-teal-soft text-teal-dark';
  return (
    <Card className="p-5 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-1.5 text-2xl font-bold text-navy">{value}</p>
      </div>
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </Card>
  );
}

export function AlertBox({ tone = 'info', title, children }) {
  const styles = {
    info: 'bg-sky-50 border-sky-200 text-sky-900',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    danger: 'bg-rose-50 border-rose-200 text-rose-900',
  };
  return (
    <div className={`rounded-xl border p-4 text-sm ${styles[tone] || styles.info}`}>
      {title && <p className="font-semibold mb-1">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
