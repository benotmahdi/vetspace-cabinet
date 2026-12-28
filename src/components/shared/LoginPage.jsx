import React, { useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { ThemeSwitcher } from './Selectors.jsx';
import { LANGUAGES } from '../../utils/i18n.js';
import { useApp } from '../../data/store.jsx';
import { isStandalonePwa } from '../../utils/pwa.js';

export function LoginPage({ onSuccess, onOpenInstall }) {
  const { t, lang, setLang, themeMode, setThemeMode, actions, isCloudMode } = useApp();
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
      <header className="px-4 sm:px-6 py-4 pt-safe flex items-center justify-between gap-3 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size={34} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-ink text-sm tracking-tight truncate">{t('appName')}</p>
            <p className="text-[11px] text-soft hidden sm:block truncate">{t('tagline')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <ThemeSwitcher mode={themeMode} onChange={setThemeMode} lang={lang} />
          </div>
          <div className="flex items-center bg-surface rounded-xl p-0.5 border border-hairline shadow-card">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                aria-pressed={lang === l.code}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[34px] ${
                  lang === l.code ? 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950 shadow-sm' : 'text-soft hover:text-ink'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          {!standalone && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="vs-btn-secondary py-2 px-3 min-h-[38px] text-xs"
              aria-label={t('installApp')}
            >
              <Download className="w-4 h-4 text-vet-700" />
              <span className="hidden sm:inline">{t('installApp')}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12 pb-safe">
        <div className="w-full max-w-md space-y-6">
          <div className="vs-card p-6 sm:p-9 shadow-soft">
            <div className="flex flex-col items-center text-center mb-8">
              <BrandMark size={60} className="mb-4 shadow-sm rounded-2xl" />
              <h1 className="text-2xl font-extrabold text-ink tracking-tight">{t('appName')}</h1>
              <p className="text-sm text-soft mt-2 leading-relaxed max-w-xs">{t('subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="vs-label">{t('username')}</label>
                <input
                  className="vs-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  autoCapitalize="none"
                  required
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
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 leading-relaxed">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="vs-btn-primary w-full min-h-[48px] text-sm mt-2">
                <span>{t('signIn')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </form>
          </div>

          <div className="sm:hidden max-w-[260px] mx-auto">
            <ThemeSwitcher mode={themeMode} onChange={setThemeMode} lang={lang} fullWidth />
          </div>
          <p className="text-center text-xs text-soft">
            {t('madeBy')} • {isCloudMode ? t('cloudModeBadge') : t('localModeBadge')}
          </p>
        </div>
      </main>
    </div>
  );
}
