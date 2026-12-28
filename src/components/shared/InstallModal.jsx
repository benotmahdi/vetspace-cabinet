import React, { useState } from 'react';
import { Check, Copy, Download, Monitor, Share, Smartphone, Sparkles } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { BrandMark } from './BrandMark.jsx';
import { isIosDevice, isStandalonePwa } from '../../utils/pwa.js';
import { useApp } from '../../data/store.jsx';

export function InstallModal({ open, onClose, deferredPrompt, onInstall }) {
  const { t, notifyToast } = useApp();
  const [copiedPath, setCopiedPath] = useState('');
  const standalone = isStandalonePwa();
  const ios = isIosDevice();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const shortcuts = [
    { label: t('shortcutAdmin'), path: '/admin', role: 'Admin' },
    { label: t('shortcutVet'), path: '/vet', role: 'Vet' },
    { label: t('shortcutCashier'), path: '/cashier', role: 'POS' }
  ];

  const copyShortcut = async (path) => {
    try {
      await navigator.clipboard.writeText(`${origin}${path}`);
      setCopiedPath(path);
      notifyToast(t('copied'));
      setTimeout(() => setCopiedPath(''), 1800);
    } catch {
      notifyToast(`${origin}${path}`, 'info');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('installTitle')}
      subtitle={t('installSubtitle')}
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-accent-soft border border-vet-200 dark:border-vet-800/80 dark:border-vet-800/70">
          <BrandMark size={52} className="shrink-0 shadow-sm rounded-2xl" />
          <div className="min-w-0">
            <p className="font-bold text-ink text-sm">{t('appName')}</p>
            <p className="text-xs text-muted mt-0.5">{t('tagline')}</p>
            {standalone && (
              <span className="vs-badge bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 mt-2">
                <Sparkles className="w-3 h-3" /> {t('alreadyInstalled')}
              </span>
            )}
          </div>
        </div>

        {deferredPrompt && !standalone && (
          <button
            type="button"
            onClick={async () => {
              await onInstall?.();
              onClose?.();
            }}
            className="vs-btn-primary w-full py-3"
          >
            <Download className="w-4 h-4" />
            {t('installNow')}
          </button>
        )}

        {ios && !standalone && (
          <div className="rounded-xl border border-hairline bg-subtle p-4 space-y-2.5 text-xs text-muted">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Share className="w-4 h-4 text-vet-700 dark:text-vet-400" />
              iPhone / iPad (Safari)
            </div>
            <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
              <li>{t('installIosStep1')}</li>
              <li>{t('installIosStep2')}</li>
              <li>{t('installIosStep3')}</li>
            </ol>
          </div>
        )}

        {!ios && !standalone && !deferredPrompt && (
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5 p-3 rounded-xl border border-hairline bg-subtle text-xs text-muted">
              <Smartphone className="w-4 h-4 text-vet-700 dark:text-vet-400 shrink-0 mt-0.5" />
              <span>{t('installAndroidHint')}</span>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl border border-hairline bg-subtle text-xs text-muted">
              <Monitor className="w-4 h-4 text-vet-700 dark:text-vet-400 shrink-0 mt-0.5" />
              <span>{t('installDesktopHint')}</span>
            </div>
          </div>
        )}

        <div className="border-t border-hairline pt-4">
          <p className="text-xs font-bold text-ink mb-1">{t('shortcutsTitle')}</p>
          <p className="text-[11px] text-soft mb-3">{t('shortcutsHint')}</p>
          <div className="space-y-2">
            {shortcuts.map((sc) => (
              <div
                key={sc.path}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-hairline bg-surface"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">{sc.label}</p>
                  <p className="text-[11px] text-soft truncate font-mono">{origin}{sc.path}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyShortcut(sc.path)}
                  className="vs-btn-secondary px-2.5 py-1.5 text-xs shrink-0"
                >
                  {copiedPath === sc.path ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedPath === sc.path ? t('copied') : t('copyLink')}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
