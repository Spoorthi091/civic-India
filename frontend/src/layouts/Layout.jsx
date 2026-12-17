import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, User, Lock, LogOut, Globe } from 'lucide-react';
import { T, lang } from '../utils/i18n';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const l = lang();
  const t = T[l] || T.en;
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const isStaff = role === 'admin' || role === 'reviewer';

  const primaryNav = [
    ['/', t.Home],
    ['/detect', t.Detection],
    ['/rules', t.Rules],
    ['/education', t.Education],
    ['/assistant', t.Assistant],
    ['/report', t.Report],
    ...(token ? [['/dashboard', t.Dashboard], ['/history', t.History]] : []),
    ...(isStaff ? [['/admin', t.Admin]] : []),
    ['/about', t.About],
    ['/contact', t.Contact],
  ];

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('full_name');
    setOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-navy">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-navy text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="/logo/agentix.svg" alt="Agentix Labs" className="w-9 h-9 rounded-lg" />
            <div className="leading-tight">
              <span className="block font-bold text-base tracking-tight text-white">CIVICGUARD AI</span>
              <span className="block text-[11px] font-medium text-teal tracking-wide">by Agentix Labs</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryNav.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive ? 'bg-white/15 text-white' : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-navy-light border border-white/15 rounded-lg px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-teal" />
              <select
                aria-label="Language"
                className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
                value={l}
                onChange={e => {
                  localStorage.setItem('lang', e.target.value);
                  window.location.reload();
                }}
              >
                <option value="en" className="text-navy">English</option>
                <option value="hi" className="text-navy">हिन्दी</option>
                <option value="te" className="text-navy">తెలుగు</option>
              </select>
            </div>

            {token ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/profile"
                  className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition"
                  title={t.Profile}
                >
                  <User className="w-4 h-4" />
                </Link>
                <Link
                  to="/settings"
                  className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition"
                  title={t.Settings}
                >
                  <Lock className="w-4 h-4" />
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t.Logout}
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-teal hover:bg-teal-dark text-white transition shadow-sm"
              >
                {t.Login}
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
            onClick={() => setOpen(!open)}
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {open && (
          <div className="lg:hidden border-t border-white/10 bg-navy-light px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {primaryNav.map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-teal text-white' : 'text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              {token && (
                <>
                  <NavLink to="/profile" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10">
                    {t.Profile}
                  </NavLink>
                  <NavLink to="/settings" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10">
                    {t.Settings}
                  </NavLink>
                </>
              )}
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <select
                className="bg-navy text-white border border-white/20 rounded-lg px-2.5 py-1.5 text-xs"
                value={l}
                onChange={e => {
                  localStorage.setItem('lang', e.target.value);
                  window.location.reload();
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="te">తెలుగు</option>
              </select>
              {token ? (
                <button onClick={logout} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-600 text-white">
                  {t.Logout}
                </button>
              ) : (
                <Link to="/login" onClick={() => setOpen(false)} className="px-4 py-1.5 rounded-lg text-xs font-medium bg-teal text-white">
                  {t.Login}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-navy text-slate-300 border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <img src="/logo/agentix.svg" alt="Agentix Labs" className="w-7 h-7 rounded" />
              <span className="font-bold text-white">CIVICGUARD AI</span>
            </div>
            <p className="text-xs text-slate-400">
              {t.footerTag}
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-semibold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal" /> {t.footerSafeguardsTitle}
            </p>
            <p className="text-slate-400">
              {t.footerSafeguardsDesc}
            </p>
          </div>
          <div className="space-y-1.5 text-xs md:text-right">
            <p className="text-white font-medium">{t.footerEduTitle}</p>
            <p className="text-slate-400">
              {t.footerEduDesc}
            </p>
            <p className="text-slate-500 pt-1">© {new Date().getFullYear()} {t.footerRights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
