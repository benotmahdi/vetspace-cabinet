import React, { useState } from 'react';
import { ArrowRight, Download, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { ThemeSwitcher } from './Selectors.jsx';
import { LANGUAGES } from '../../utils/i18n.js';
import { useApp } from '../../data/store.jsx';
import { isStandalonePwa } from '../../utils/pwa.js';

/**
 * Clean first-run setup screen when running standalone with zero test data.
 * Mobile-first spacious layout for Android & iPhone (no horizontal crowding, 16px inputs).
 */
export function SetupPage({ onComplete, onOpenInstall }) {
  const { lang, setLang, themeMode, setThemeMode, t, actions } = useApp();
  const [branchName, setBranchName] = useState('');
  const [branchCode, setBranchCode] = useState('MAIN');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const standalone = isStandalonePwa();

  const labels = {
    fr: {
      heading: 'Initialiser Vet Space',
      desc: 'Base propre sans données de test. Créez votre cabinet principal et votre compte Administrateur.',
      branchLabel: 'Nom de votre cabinet / pharmacie',
      branchPlaceholder: 'ex: Cabinet Vétérinaire El Amal',
      codeLabel: 'Code court',
      adminLabel: 'Nom complet (Admin)',
      adminPlaceholder: 'ex: Dr. Ahmed',
      confirmLabel: 'Confirmer le mot de passe',
      pwMismatch: 'Les mots de passe ne correspondent pas.',
      pwShort: 'Le mot de passe doit contenir au moins 6 caractères.',
      submit: 'Créer mon espace'
    },
    ar: {
      heading: 'تهيئة Vet Space',
      desc: 'قاعدة بيانات نظيفة بدون بيانات تجريبية. أنشئ عيادتك الرئيسية وحساب المدير.',
      branchLabel: 'اسم العيادة / الصيدلية',
      branchPlaceholder: 'مثال: عيادة الأمل البيطرية',
      codeLabel: 'الرمز المختصر',
      adminLabel: 'الاسم الكامل (المدير)',
      adminPlaceholder: 'مثال: د. أحمد',
      confirmLabel: 'تأكيد كلمة المرور',
      pwMismatch: 'كلمتا المرور غير متطابقتين.',
      pwShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      submit: 'إنشاء المساحة'
    },
    en: {
      heading: 'Set Up Vet Space',
      desc: 'Clean database with zero test data. Create your main clinic branch and Admin account.',
      branchLabel: 'Clinic / Pharmacy Name',
      branchPlaceholder: 'e.g. Vet Space Main Clinic',
      codeLabel: 'Short Code',
      adminLabel: 'Admin Full Name',
      adminPlaceholder: 'e.g. Dr. Ahmed',
      confirmLabel: 'Confirm Password',
      pwMismatch: 'Passwords do not match.',
      pwShort: 'Password must be at least 6 characters.',
      submit: 'Create Workspace'
    }
  }[lang] || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError(labels.pwShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(labels.pwMismatch);
      return;
    }
    setBusy(true);
    const res = await actions.initializeCleanWorkspace({
      branchName,
      branchCode,
      fullName,
      username,
      password
    });
    setBusy(false);
    if (!res?.ok) {
      setError(res?.error || 'Setup error');
      return;
    }
    onComplete?.(res.user);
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

      <main className="flex-1 flex items-start sm:items-center justify-center px-4 py-6 sm:py-10 pb-safe">
        <div className="vs-card w-full max-w-lg p-6 sm:p-9 shadow-soft space-y-6">
          <div className="text-center space-y-2.5">
            <BrandMark size={56} className="mx-auto rounded-2xl shadow-sm" />
            <div>
              <span className="vs-badge bg-accent-soft text-vet-800 dark:text-vet-300 border border-vet-200 dark:border-vet-800">
                <ShieldCheck className="w-3.5 h-3.5" /> Clean Production Start
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-ink tracking-tight">{labels.heading}</h1>
            <p className="text-sm text-soft leading-relaxed">{labels.desc}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="vs-label">{labels.branchLabel} *</label>
                <input
                  className="vs-input"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder={labels.branchPlaceholder}
                  required
                />
              </div>
              <div>
                <label className="vs-label">{labels.codeLabel}</label>
                <input
                  className="vs-input font-mono uppercase"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder="MAIN"
                  required
                />
              </div>
            </div>

            <div>
              <label className="vs-label">{labels.adminLabel} *</label>
              <input
                className="vs-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={labels.adminPlaceholder}
                required
              />
            </div>

            <div>
              <label className="vs-label">{t('username')} *</label>
              <input
                className="vs-input font-mono"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="vs-label">{t('password')} *</label>
                <input
                  type="password"
                  minLength={6}
                  className="vs-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div>
                <label className="vs-label">{labels.confirmLabel} *</label>
                <input
                  type="password"
                  minLength={6}
                  className="vs-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 leading-relaxed">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="vs-btn-primary w-full min-h-[48px] text-sm mt-2">
              <span>{labels.submit}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
