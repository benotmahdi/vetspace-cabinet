import React, { useState } from 'react';
import {
  Building2,
  CalendarClock,
  Coins,
  LayoutDashboard,
  Package,
  PawPrint,
  ReceiptText,
  ShieldAlert
} from 'lucide-react';
import { AppShell } from '../shared/AppShell.jsx';
import { AdminOverview } from './AdminOverview.jsx';
import { AdminCatalog } from './AdminCatalog.jsx';
import { AdminCommissions } from './AdminCommissions.jsx';
import { AdminAudit, AdminClients, AdminQueue, AdminSales, AdminTeam } from './AdminOperations.jsx';
import { useApp } from '../../data/store.jsx';

export function AdminDashboard({ onOpenInstall }) {
  const { state, t } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [branchId, setBranchId] = useState('all');

  const pendingEnc = state.encounters.filter((e) => e.status === 'pending').length;
  const unpaidCount = state.sales.filter((s) => s.status !== 'cancelled' && s.dueDzd > 0).length;

  const tabs = [
    { id: 'overview', label: t('tab_overview'), shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'sales', label: t('tab_sales'), shortLabel: 'Ventes', icon: ReceiptText, badge: unpaidCount, badgeColor: 'bg-rose-500 text-white' },
    { id: 'catalog', label: t('tab_catalog'), shortLabel: 'Stock', icon: Package },
    { id: 'commissions', label: t('tab_commissions'), shortLabel: 'Comm.', icon: Coins },
    { id: 'clients', label: t('tab_clients'), shortLabel: 'Clients', icon: PawPrint },
    { id: 'queue', label: t('tab_queue'), shortLabel: 'File', icon: CalendarClock, badge: pendingEnc, badgeColor: 'bg-amber-500 text-white' },
    { id: 'team', label: t('tab_team'), shortLabel: 'Équipe', icon: Building2 },
    { id: 'audit', label: t('tab_audit'), shortLabel: 'Log', icon: ShieldAlert }
  ];

  return (
    <AppShell
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title={t(`tab_${activeTab}`)}
      onOpenInstall={onOpenInstall}
      branchId={branchId}
      onBranchChange={setBranchId}
      showBranchSelector
    >
      {activeTab === 'overview' && <AdminOverview branchId={branchId} onNavigateTab={setActiveTab} />}
      {activeTab === 'sales' && <AdminSales branchId={branchId} />}
      {activeTab === 'catalog' && <AdminCatalog branchId={branchId} />}
      {activeTab === 'commissions' && <AdminCommissions branchId={branchId} />}
      {activeTab === 'clients' && <AdminClients branchId={branchId} />}
      {activeTab === 'queue' && <AdminQueue branchId={branchId} />}
      {activeTab === 'team' && <AdminTeam />}
      {activeTab === 'audit' && <AdminAudit />}
    </AppShell>
  );
}
