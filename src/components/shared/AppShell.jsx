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
    <div className="min-h-dvh bg-canvas text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar (minimalist vertical rail) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-white border-e border-hairline sticky top-0 h-dvh no-print">
        <div className="px-5 h-16 flex items-center gap-3 border-b border-hairline">
          <BrandMark size={34} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-sm tracking-tight truncate">{t('appName')}</p>
            <p className="text-[11px] text-vet-700 font-medium truncate">{t(`role_${currentUser?.role || 'admin'}`)}</p>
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
                    ? 'bg-vet-50 text-vet-800 border border-vet-100 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-vet-700' : 'text-slate-400'}`} />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    tab.badgeColor || 'bg-vet-700 text-white'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-hairline space-y-2">
          {canInstall && !standalone && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-vet-50 hover:bg-vet-100 text-vet-800 border border-vet-100 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t('installApp')}
            </button>
          )}
          <div className="px-3 py-2 rounded-xl bg-slate-50 border border-hairline flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{currentUser?.fullName}</p>
              <p className="text-[10px] text-slate-500 truncate">
                @{currentUser?.username} {userBranch ? `• ${userBranch.code}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={actions.logout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title={t('signOut')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400">
            {isCloudMode ? t('cloudModeBadge') : t('localModeBadge')}
          </p>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 w-72 bg-white shadow-pop flex flex-col">
            <div className="px-4 h-16 flex items-center justify-between border-b border-hairline">
              <div className="flex items-center gap-2.5">
                <BrandMark size={32} />
                <div>
                  <p className="font-bold text-slate-900 text-sm">{t('appName')}</p>
                  <p className="text-[11px] text-vet-700 font-medium">{t(`role_${currentUser?.role || 'admin'}`)}</p>
                </div>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active ? 'bg-vet-50 text-vet-800 font-semibold' : 'text-slate-600'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${tab.badgeColor || 'bg-vet-700 text-white'}`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-hairline space-y-2 pb-safe">
              {canInstall && !standalone && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInstall?.();
                  }}
                  className="vs-btn-primary w-full text-xs py-2.5"
                >
                  <Download className="w-3.5 h-3.5" /> {t('installApp')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  actions.logout();
                }}
                className="vs-btn-danger w-full text-xs py-2.5"
              >
                <LogOut className="w-3.5 h-3.5" /> {t('signOut')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-hairline px-4 lg:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 rounded-xl hover:bg-slate-100 text-slate-600"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark size={28} />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {headerRight}

            {showBranchSelector && state?.branches?.length > 1 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-hairline">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <select
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                  value={branchId}
                  onChange={(e) => onBranchChange?.(e.target.value)}
                >
                  <option value="all">{t('allBranches')}</option>
                  {state.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-hairline/60">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    lang === l.code ? 'bg-white text-vet-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              className={`hidden sm:inline-flex p-2 rounded-xl border border-hairline transition-colors ${
                soundEnabled ? 'bg-white text-vet-700 hover:bg-vet-50' : 'bg-slate-50 text-slate-400'
              }`}
              title={soundEnabled ? t('soundOn') : t('soundOff')}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-hairline bg-white hover:bg-slate-50 text-slate-600"
                title={t('notifications')}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute end-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-hairline rounded-2xl shadow-pop z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-hairline flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900">{t('notifications')}</p>
                      <button
                        type="button"
                        onClick={actions.markAllNotificationsRead}
                        className="text-[11px] font-semibold text-vet-700 hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> {t('markAllRead')}
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-hairline">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-400 text-center">{t('noData')}</p>
                      ) : (
                        notifications.slice(0, 12).map((n) => (
                          <div key={n.id} className={`p-3 text-xs ${n.read ? 'bg-white' : 'bg-vet-50/40'}`}>
                            <p className="font-semibold text-slate-800">{n.title}</p>
                            <p className="text-slate-600 mt-0.5">{n.body}</p>
                            <p className="text-[10px] text-slate-400 mt-1">{formatDateTime(n.createdAt, lang)}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {'Notification' in window && Notification.permission !== 'granted' && (
                      <div className="p-2.5 bg-slate-50 border-t border-hairline">
                        <button type="button" onClick={requestBrowserAlerts} className="vs-btn-secondary w-full text-xs py-1.5">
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
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vet-700 hover:bg-vet-800 text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('installShortcut')}</span>
              </button>
            )}
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (shows first 4-5 tabs) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-hairline flex items-center justify-around px-1 pt-1.5 pb-safe no-print">
        {tabs.slice(0, 5).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl min-w-[56px] transition-colors ${
                active ? 'text-vet-700' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold truncate max-w-[68px]">{tab.shortLabel || tab.label}</span>
              {tab.badge > 0 && (
                <span className={`absolute top-0 end-2 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums ${
                  tab.badgeColor || 'bg-vet-700 text-white'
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
