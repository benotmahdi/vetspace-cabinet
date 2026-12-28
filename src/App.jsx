import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { AppProvider, useApp } from './data/store.jsx';
import { LoginPage } from './components/shared/LoginPage.jsx';
import { SetupPage } from './components/shared/SetupPage.jsx';
import { InstallModal } from './components/shared/InstallModal.jsx';
import { AdminDashboard } from './components/admin/AdminDashboard.jsx';
import { VetWorkspace } from './components/vet/VetWorkspace.jsx';
import { CashierPOS } from './components/cashier/CashierPOS.jsx';
import { BrandMark } from './components/shared/BrandMark.jsx';
import { registerServiceWorker, syncManifestForRoute } from './utils/pwa.js';

function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'vet') return '/vet';
  if (role === 'vendor') return '/cashier';
  return '/';
}

function AppRouter() {
  const { loading, currentUser, needsSetup, toast } = useApp();
  const [pathname, setPathname] = useState(() => window.location.pathname || '/');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installOpen, setInstallOpen] = useState(false);

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    syncManifestForRoute(nextPath);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname || '/';
      setPathname(p);
      syncManifestForRoute(p);
    };
    window.addEventListener('popstate', onPop);
    syncManifestForRoute(pathname);
    return () => window.removeEventListener('popstate', onPop);
  }, [pathname]);

  useEffect(() => {
    registerServiceWorker();
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setInstallOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallPrompt = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return outcome === 'accepted';
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  useEffect(() => {
    if (loading || !currentUser) return;
    if (pathname === '/' || pathname === '') {
      navigate(roleHome(currentUser.role));
      return;
    }
    if (currentUser.role === 'vet' && !pathname.startsWith('/vet')) {
      navigate('/vet');
    } else if (currentUser.role === 'vendor' && !pathname.startsWith('/cashier')) {
      navigate('/cashier');
    }
  }, [loading, currentUser, pathname, navigate]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-canvas flex flex-col items-center justify-center gap-3">
        <BrandMark size={52} className="animate-pulse rounded-2xl" />
        <p className="text-sm font-semibold text-muted">Vet Space</p>
      </div>
    );
  }

  let view;
  if (needsSetup) {
    view = (
      <SetupPage
        onOpenInstall={() => setInstallOpen(true)}
        onComplete={(user) => navigate(roleHome(user?.role || 'admin'))}
      />
    );
  } else if (!currentUser) {
    view = (
      <LoginPage
        onOpenInstall={() => setInstallOpen(true)}
        onSuccess={(user) => {
          navigate(roleHome(user.role));
        }}
      />
    );
  } else if (pathname.startsWith('/vet')) {
    view = <VetWorkspace onOpenInstall={() => setInstallOpen(true)} />;
  } else if (pathname.startsWith('/cashier')) {
    view = <CashierPOS onOpenInstall={() => setInstallOpen(true)} />;
  } else if (currentUser.role === 'admin') {
    view = <AdminDashboard onOpenInstall={() => setInstallOpen(true)} />;
  } else {
    view =
      currentUser.role === 'vet'
        ? <VetWorkspace onOpenInstall={() => setInstallOpen(true)} />
        : <CashierPOS onOpenInstall={() => setInstallOpen(true)} />;
  }

  return (
    <>
      {view}

      <InstallModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstall={handleInstallPrompt}
      />

      {toast && (
        <div className="fixed top-4 start-1/2 -translate-x-1/2 z-[100] no-print pointer-events-none px-4 w-full max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-pop border text-xs font-semibold ${
              toast.variant === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/70 text-rose-800 dark:text-rose-300'
                : toast.variant === 'info'
                ? 'bg-surface border-hairline text-ink'
                : 'bg-vet-900 border-vet-800 text-white'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : toast.variant === 'info' ? (
              <Info className="w-4 h-4 shrink-0 text-vet-700 dark:text-vet-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-vet-300" />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
