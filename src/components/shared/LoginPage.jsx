import React, { useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { LANGUAGES } from '../../utils/i18n.js';
import { useApp } from '../../data/store.jsx';
import { isStandalonePwa } from '../../utils/pwa.js';

export function LoginPage({ onSuccess, onOpenInstall }) {
  const { t, lang, setLang, actions, isCloudMode } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const standalone = isStandalonePwa();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await actions.login(username, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || t('loginError'));
      return;
    }
    onSuccess?.(res.user);
  };

  return (
    <div className="min-h-dvh bg-canvas flex flex-col">
      <header className="px-5 py-4 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <BrandMark size={34} />
          <div>
            <p className="font-bold text-slate-900 text-sm tracking-tight">{t('appName')}</p>
            <p className="text-[11px] text-slate-500">{t('tagline')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white rounded-xl p-0.5 border border-hairline shadow-card">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                aria-pressed={lang === l.code}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  lang === l.code ? 'bg-vet-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          {!standalone && (
            <button type="button" onClick={onOpenInstall} className="vs-btn-secondary py-2 px-3 text-xs">
              <Download className="w-3.5 h-3.5 text-vet-700" />
              <span className="hidden sm:inline">{t('installApp')}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-5">
          <div className="vs-card p-7 sm:p-8 shadow-soft">
            <div className="flex flex-col items-center text-center mb-6">
              <BrandMark size={56} className="mb-4 shadow-sm rounded-2xl" />
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{t('appName')}</h1>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed max-w-xs">{t('subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="vs-label">{t('username')}</label>
                <input
                  className="vs-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="vs-label">{t('password')}</label>
                <input
                  type="password"
                  className="vs-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="vs-btn-primary w-full py-3">
                <span>{t('signIn')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400">
            {t('madeBy')} • {isCloudMode ? t('cloudModeBadge') : t('localModeBadge')}
          </p>
        </div>
      </main>
    </div>
  );
}
