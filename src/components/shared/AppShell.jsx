import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCheck,
  Download,
  LogOut,
  Menu,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';
import { ThemeSwitcher } from './Selectors.jsx';
import { LANGUAGES } from '../../utils/i18n.js';
import { useApp } from '../../data/store.jsx';
import { formatDateTime } from '../../utils/logic.js';
import { isStandalonePwa } from '../../utils/pwa.js';

export function AppShell({
  tabs = [],
  activeTab,
  onTabChange,
  title,
  headerRight = null,
  onOpenInstall,
  canInstall = true,
  branchId,
  onBranchChange,
  showBranchSelector = false,
  children
}) {
  const {
    state,
    currentUser,
    isCloudMode,
    lang,
    setLang,
    themeMode,
    setThemeMode,
    t,
    soundEnabled,
    toggleSound,
    actions,
    notifyToast
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const standalone = isStandalonePwa();

  const notifications = (state?.notifications || []).filter((n) => {
    if (currentUser?.role === 'admin') return true;
    if (!n.targetRole || n.targetRole === currentUser?.role) {
      if (!n.branchId || !currentUser?.branchId || n.branchId === currentUser.branchId) return true;
    }
    return false;
  });
  const unreadCount = notifications.filter((n) => !n.read).length;

  const userBranch = currentUser?.branchId
    ? state?.branches.find((b) => b.id === currentUser.branchId)
    : null;

  const requestBrowserAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const res = await Notification.requestPermission();
    if (res === 'granted') notifyToast(t('alertsEnabled'));
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-surface border-e border-hairline sticky top-0 h-dvh no-print">
        <div className="px-5 h-16 flex items-center gap-3 border-b border-hairline">
          <BrandMark size={34} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-ink text-sm tracking-tight truncate">{t('appName')}</p>
            <p className="text-[11px] text-vet-700 dark:text-vet-400 font-medium truncate">
              {t(`role_${currentUser?.role || 'admin'}`)}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-accent-soft text-vet-800 dark:text-vet-300 border border-vet-200 dark:border-vet-800 font-semibold'
                    : 'text-muted hover:bg-subtle hover:text-ink border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-vet-700 dark:text-vet-400' : 'text-soft'}`} />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    tab.badgeColor || 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-hairline space-y-2.5">
          <ThemeSwitcher mode={themeMode} onChange={setThemeMode} lang={lang} fullWidth />
          {canInstall && !standalone && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-accent-soft hover:bg-vet-100 dark:hover:bg-vet-900/60 text-vet-800 dark:text-vet-300 border border-vet-200 dark:border-vet-800 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t('installApp')}
            </button>
          )}
          <div className="px-3 py-2.5 rounded-xl bg-subtle border border-hairline flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink truncate">{currentUser?.fullName}</p>
              <p className="text-[10px] text-soft truncate">
                @{currentUser?.username} {userBranch ? `• ${userBranch.code}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={actions.logout}
              className="p-2 rounded-lg text-soft hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
              title={t('signOut')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-center text-soft">
            {isCloudMode ? t('cloudModeBadge') : t('localModeBadge')}
          </p>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 w-[82vw] max-w-xs bg-surface shadow-pop flex flex-col border-e border-hairline">
            <div className="px-5 py-4 pt-safe flex items-center justify-between border-b border-hairline">
              <div className="flex items-center gap-3 min-w-0">
                <BrandMark size={34} className="shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-ink text-sm truncate">{t('appName')}</p>
                  <p className="text-[11px] text-vet-700 dark:text-vet-400 font-medium truncate">
                    {currentUser?.fullName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-soft hover:bg-subtle min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {showBranchSelector && state?.branches?.length > 1 && (
              <div className="px-4 pt-4">
                <label className="vs-label">{t('branch')}</label>
                <select
                  className="vs-input"
                  value={branchId}
                  onChange={(e) => {
                    onBranchChange?.(e.target.value);
                    setMobileMenuOpen(false);
                  }}
                >
                  <option value="all">{t('allBranches')}</option>
                  {state.branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            )}

            <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onTabChange(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium min-h-[46px] ${
                      active
                        ? 'bg-accent-soft text-vet-800 dark:text-vet-300 font-semibold border border-vet-200 dark:border-vet-800'
                        : 'text-muted'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        tab.badgeColor || 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950'
                      }`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-hairline space-y-3 pb-safe bg-subtle/60">
              <ThemeSwitcher mode={themeMode} onChange={setThemeMode} lang={lang} fullWidth />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center bg-surface rounded-xl p-1 border border-hairline flex-1 justify-between">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                        lang === l.code
                          ? 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950 shadow-sm'
                          : 'text-soft'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`min-w-[44px] min-h-[44px] rounded-xl border border-hairline flex items-center justify-center ${
                    soundEnabled ? 'bg-surface text-vet-700 dark:text-vet-400' : 'bg-subtle text-soft'
                  }`}
                  title={soundEnabled ? t('soundOn') : t('soundOff')}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

              {canInstall && !standalone && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInstall?.();
                  }}
                  className="vs-btn-primary w-full text-xs"
                >
                  <Download className="w-4 h-4" /> {t('installApp')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  actions.logout();
                }}
                className="vs-btn-danger w-full text-xs min-h-[44px]"
              >
                <LogOut className="w-4 h-4" /> {t('signOut')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 min-h-[60px] bg-surface/95 backdrop-blur border-b border-hairline px-4 lg:px-6 pt-safe pb-2.5 lg:py-0 lg:h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 rounded-xl hover:bg-subtle text-ink min-w-[42px] min-h-[42px] flex items-center justify-center"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-ink tracking-tight truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight}

            {showBranchSelector && state?.branches?.length > 1 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-subtle border border-hairline">
                <Building2 className="w-3.5 h-3.5 text-soft" />
                <select
                  className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer"
                  value={branchId}
                  onChange={(e) => onBranchChange?.(e.target.value)}
                >
                  <option value="all">{t('allBranches')}</option>
                  {state.branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="hidden sm:flex items-center bg-subtle rounded-xl p-0.5 border border-hairline">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    lang === l.code
                      ? 'bg-surface text-vet-700 dark:text-vet-300 shadow-sm'
                      : 'text-soft hover:text-ink'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className={`hidden sm:inline-flex p-2 rounded-xl border border-hairline transition-colors ${
                soundEnabled ? 'bg-surface text-vet-700 dark:text-vet-400 hover:bg-accent-soft' : 'bg-subtle text-soft'
              }`}
              title={soundEnabled ? t('soundOn') : t('soundOff')}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2.5 sm:p-2 rounded-xl border border-hairline bg-surface hover:bg-subtle text-muted min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 flex items-center justify-center"
                title={t('notifications')}
              >
                <Bell className="w-[18px] h-[18px] sm:w-4 sm:h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="fixed sm:absolute top-16 sm:top-auto end-4 sm:end-0 sm:mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-surface border border-hairline rounded-2xl shadow-pop z-50 overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-hairline flex items-center justify-between">
                      <p className="text-xs font-bold text-ink">{t('notifications')}</p>
                      <button
                        type="button"
                        onClick={actions.markAllNotificationsRead}
                        className="text-[11px] font-semibold text-vet-700 dark:text-vet-400 hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> {t('markAllRead')}
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-hairline">
                      {notifications.length === 0 ? (
                        <p className="p-5 text-xs text-soft text-center">{t('noData')}</p>
                      ) : (
                        notifications.slice(0, 12).map((n) => (
                          <div key={n.id} className={`p-3.5 text-xs ${n.read ? 'bg-surface' : 'bg-accent-soft/60'}`}>
                            <p className="font-semibold text-ink">{n.title}</p>
                            <p className="text-muted mt-0.5 leading-relaxed">{n.body}</p>
                            <p className="text-[10px] text-soft mt-1">{formatDateTime(n.createdAt, lang)}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {'Notification' in window && Notification.permission !== 'granted' && (
                      <div className="p-3 bg-subtle border-t border-hairline">
                        <button type="button" onClick={requestBrowserAlerts} className="vs-btn-secondary w-full text-xs">
                          <Bell className="w-3.5 h-3.5" /> {t('enableAlerts')}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {!standalone && canInstall && (
              <button
                type="button"
                onClick={onOpenInstall}
                className="inline-flex items-center gap-1.5 p-2.5 sm:px-3 sm:py-1.5 rounded-xl bg-vet-700 hover:bg-vet-800 dark:bg-vet-500 dark:hover:bg-vet-400 dark:text-slate-950 text-white text-xs font-semibold transition-colors min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 justify-center"
                aria-label={t('installShortcut')}
              >
                <Download className="w-[18px] h-[18px] sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">{t('installShortcut')}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-5 lg:p-6 pb-28 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur border-t border-hairline flex items-stretch justify-around px-2 pt-2 pb-safe no-print">
        {tabs.slice(0, 4).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex-1 flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl min-h-[50px] transition-colors ${
                active ? 'text-vet-700 dark:text-vet-300 bg-accent-soft' : 'text-soft'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold truncate max-w-[74px] leading-none">{tab.shortLabel || tab.label}</span>
              {tab.badge > 0 && (
                <span className={`absolute top-0.5 end-2 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                  tab.badgeColor || 'bg-vet-700 dark:bg-vet-500 text-white dark:text-slate-950'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
