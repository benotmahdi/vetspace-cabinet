import React, { useState } from 'react';
import {
  Ban,
  Building2,
  Check,
  Copy,
  Download,
  KeyRound,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  UserPlus
} from 'lucide-react';
import { Modal } from '../shared/Modal.jsx';
import { QuickClientModal } from '../shared/QuickClientModal.jsx';
import { ReceiptModal } from '../shared/ReceiptModal.jsx';
import { useApp } from '../../data/store.jsx';
import { downloadCsv, formatDate, formatDateTime, formatDzd } from '../../utils/logic.js';

export function AdminSales({ branchId }) {
  const { state, t, lang, actions, notifyToast } = useApp();
  const [filter, setFilter] = useState('all');
  const [receiptSale, setReceiptSale] = useState(null);
  const [debtSale, setDebtSale] = useState(null);
  const [debtAmount, setDebtAmount] = useState('');

  const rows = state.sales.filter((s) => {
    if (branchId !== 'all' && s.branchId !== branchId) return false;
    if (filter === 'unpaid') return s.status !== 'cancelled' && s.dueDzd > 0;
    if (filter === 'paid') return s.status !== 'cancelled' && s.dueDzd === 0;
    if (filter === 'cancelled') return s.status === 'cancelled';
    return true;
  });

  const exportSales = () => {
    downloadCsv(
      `vetspace-sales-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Code', 'Date', 'Branch', 'Owner', 'Subtotal DZD', 'Discount DZD', 'Net DZD', 'Paid DZD', 'Due DZD', 'Method', 'Status'],
      rows.map((s) => [
        s.code,
        s.createdAt,
        state.branches.find((b) => b.id === s.branchId)?.name || '',
        state.owners.find((o) => o.id === s.ownerId)?.fullName || t('walkInClient'),
        s.subtotalDzd,
        s.discountDzd,
        s.netTotalDzd,
        s.paidDzd,
        s.dueDzd,
        s.paymentMethod,
        s.status
      ])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 flex-wrap">
          {['all', 'unpaid', 'paid', 'cancelled'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                filter === f ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline'
              }`}
            >
              {f === 'all' ? t('allItems') : f === 'unpaid' ? t('unpaidCredits') : t(`status_${f}`)}
            </button>
          ))}
        </div>
        <button type="button" onClick={exportSales} className="vs-btn-secondary py-2 px-3 text-xs">
          <Download className="w-3.5 h-3.5" /> {t('exportCsv')}
        </button>
      </div>

      {/* Mobile Sales Cards */}
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="vs-card p-8 text-center text-xs text-soft">{t('noData')}</div>
        ) : (
          rows.map((s) => {
            const owner = s.ownerId ? state.owners.find((o) => o.id === s.ownerId) : null;
            return (
              <div key={s.id} className={`vs-card p-4 space-y-3 ${s.status === 'cancelled' ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-ink">{owner?.fullName || t('walkInClient')}</p>
                    <p className="text-[11px] font-mono text-soft">{s.code} • {formatDateTime(s.createdAt, lang)}</p>
                  </div>
                  <span className={`vs-badge ${s.status === 'cancelled' ? 'bg-subtle text-soft' : s.dueDzd > 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'}`}>
                    {s.status === 'cancelled' ? t('status_cancelled') : t(`status_${s.paymentStatus}`)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-extrabold text-ink tabular-nums">{formatDzd(s.netTotalDzd, lang)}</span>
                  {s.dueDzd > 0 && <span className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">{t('remaining')}: {formatDzd(s.dueDzd, lang)}</span>}
                </div>
                <div className="flex gap-2 pt-2 border-t border-hairline">
                  {s.status !== 'cancelled' && s.dueDzd > 0 && (
                    <button type="button" onClick={() => { setDebtSale(s); setDebtAmount(String(s.dueDzd)); }} className="vs-btn-primary flex-1 py-2 text-xs">
                      {t('collectPayment')}
                    </button>
                  )}
                  <button type="button" onClick={() => setReceiptSale(s)} className="vs-btn-secondary flex-1 py-2 text-xs">
                    <Printer className="w-3.5 h-3.5" /> {t('print')}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="hidden md:block vs-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-subtle border-b border-hairline text-soft">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">Code</th>
              <th className="px-4 py-3 text-start font-semibold">{t('ownerName')}</th>
              <th className="px-4 py-3 text-start font-semibold">{t('branch')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('netTotal')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('remaining')}</th>
              <th className="px-4 py-3 text-center font-semibold">Statut</th>
              <th className="px-4 py-3 text-end font-semibold">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-soft">{t('noData')}</td>
              </tr>
            )}
            {rows.map((s) => {
              const owner = s.ownerId ? state.owners.find((o) => o.id === s.ownerId) : null;
              const br = state.branches.find((b) => b.id === s.branchId);
              return (
                <tr key={s.id} className={s.status === 'cancelled' ? 'opacity-50' : ''}>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-ink">{s.code}</p>
                    <p className="text-[10px] text-soft">{formatDateTime(s.createdAt, lang)}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">{owner?.fullName || t('walkInClient')}</td>
                  <td className="px-4 py-3 text-soft">{br?.code || '—'}</td>
                  <td className="px-4 py-3 text-end font-bold tabular-nums">{formatDzd(s.netTotalDzd, lang)}</td>
                  <td className={`px-4 py-3 text-end font-bold tabular-nums ${s.dueDzd > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-soft'}`}>
                    {formatDzd(s.dueDzd, lang)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`vs-badge ${
                      s.status === 'cancelled' ? 'bg-subtle text-soft' :
                      s.dueDzd > 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    }`}>
                      {s.status === 'cancelled' ? t('status_cancelled') : t(`status_${s.paymentStatus}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <div className="inline-flex gap-1">
                      {s.status !== 'cancelled' && s.dueDzd > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setDebtSale(s);
                            setDebtAmount(String(s.dueDzd));
                          }}
                          className="vs-btn-primary py-1 px-2 text-[11px]"
                        >
                          {t('collectPayment')}
                        </button>
                      )}
                      <button type="button" onClick={() => setReceiptSale(s)} className="vs-btn-secondary py-1 px-2 text-[11px]">
                        <Printer className="w-3 h-3" />
                      </button>
                      {s.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`${t('voidSale')} ${s.code} ?`)) {
                              actions.voidSale(s.id);
                              notifyToast(`${s.code} ${t('status_cancelled')}`);
                            }
                          }}
                          className="vs-btn-danger py-1 px-2 text-[11px]"
                          title={t('voidSale')}
                        >
                          <Ban className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ReceiptModal sale={receiptSale} open={Boolean(receiptSale)} onClose={() => setReceiptSale(null)} />

      <Modal
        open={Boolean(debtSale)}
        onClose={() => setDebtSale(null)}
        title={`${t('collectPayment')} — ${debtSale?.code || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setDebtSale(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                actions.recordDebtPayment(debtSale.id, Number(debtAmount), 'cash');
                notifyToast(t('paymentRecorded'));
                setDebtSale(null);
              }}
              className="vs-btn-primary"
            >
              {t('confirm')}
            </button>
          </>
        }
      >
        <input type="number" min="1" max={debtSale?.dueDzd} className="vs-input tabular-nums" value={debtAmount} onChange={(e) => setDebtAmount(e.target.value)} />
      </Modal>
    </div>
  );
}

export function AdminClients({ branchId }) {
  const { state, t, lang } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const owners = state.owners.filter((o) => {
    const q = search.trim().toLowerCase();
    return !q || o.fullName.toLowerCase().includes(q) || (o.phone || '').includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-soft absolute top-3 start-3.5" />
          <input className="vs-input ps-10" placeholder={t('search')} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="vs-btn-primary shrink-0">
          <UserPlus className="w-4 h-4" /> {t('newOwnerPet')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {owners.length === 0 && (
          <div className="vs-card p-8 text-center text-xs text-soft md:col-span-2 lg:col-span-3">{t('noData')}</div>
        )}
        {owners.map((o) => {
          const pets = state.pets.filter((p) => p.ownerId === o.id);
          const debt = state.sales
            .filter((s) => s.ownerId === o.id && s.status !== 'cancelled')
            .reduce((sum, s) => sum + (s.dueDzd || 0), 0);
          return (
            <div key={o.id} className="vs-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-ink">{o.fullName}</p>
                  <p className="text-xs text-soft">{o.phone || '—'} {o.address ? `• ${o.address}` : ''}</p>
                </div>
                {debt > 0 && (
                  <span className="vs-badge bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 tabular-nums">{formatDzd(debt, lang)}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pets.map((p) => (
                  <span key={p.id} className="text-[11px] bg-accent-soft text-vet-800 dark:text-vet-300 border border-vet-200 dark:border-vet-800/80 dark:border-vet-800/70 px-2 py-0.5 rounded-full font-medium">
                    {p.name} ({t(`species_${p.species}`)})
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <QuickClientModal open={modalOpen} onClose={() => setModalOpen(false)} defaultBranchId={branchId !== 'all' ? branchId : null} />
    </div>
  );
}

export function AdminQueue({ branchId }) {
  const { state, t, lang, actions } = useApp();
  const rows = state.appointments.filter((a) => branchId === 'all' || a.branchId === branchId);
  return (
    <>
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="vs-card p-8 text-center text-xs text-soft">{t('noData')}</div>
        ) : (
          rows.map((a) => (
            <div key={a.id} className="vs-card p-4 space-y-3">
              <div>
                <p className="font-bold text-sm text-ink">{state.pets.find((p) => p.id === a.petId)?.name || '—'}</p>
                <p className="text-xs text-soft mt-0.5">
                  {state.owners.find((o) => o.id === a.ownerId)?.fullName || '—'} • {formatDate(a.scheduledAt, lang)}
                </p>
                {a.reason && <p className="text-xs text-muted mt-1">{a.reason}</p>}
              </div>
              <select
                className="vs-input"
                value={a.status}
                onChange={(e) => actions.updateAppointmentStatus(a.id, e.target.value)}
              >
                {['waiting', 'scheduled', 'in_progress', 'done', 'cancelled'].map((st) => (
                  <option key={st} value={st}>{t(`status_${st}`)}</option>
                ))}
              </select>
            </div>
          ))
        )}
      </div>
      <div className="hidden md:block vs-card overflow-x-auto">
      <table className="w-full text-xs">
        <thead className="bg-subtle border-b border-hairline text-soft">
          <tr>
            <th className="px-4 py-3 text-start font-semibold">{t('petName')}</th>
            <th className="px-4 py-3 text-start font-semibold">{t('ownerName')}</th>
            <th className="px-4 py-3 text-start font-semibold">{t('chiefComplaint')}</th>
            <th className="px-4 py-3 text-start font-semibold">Date</th>
            <th className="px-4 py-3 text-center font-semibold">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-xs text-soft">{t('noData')}</td>
            </tr>
          )}
          {rows.map((a) => (
            <tr key={a.id}>
              <td className="px-4 py-3 font-bold text-ink">{state.pets.find((p) => p.id === a.petId)?.name || '—'}</td>
              <td className="px-4 py-3 text-muted">{state.owners.find((o) => o.id === a.ownerId)?.fullName || '—'}</td>
              <td className="px-4 py-3 text-muted">{a.reason}</td>
              <td className="px-4 py-3 text-soft">{formatDate(a.scheduledAt, lang)}</td>
              <td className="px-4 py-3 text-center">
                <select
                  className="vs-input py-1 text-xs w-auto inline-block"
                  value={a.status}
                  onChange={(e) => actions.updateAppointmentStatus(a.id, e.target.value)}
                >
                  {['waiting', 'scheduled', 'in_progress', 'done', 'cancelled'].map((st) => (
                    <option key={st} value={st}>{t(`status_${st}`)}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

export function AdminTeam() {
  const { state, t, actions, notifyToast, isCloudMode } = useApp();
  const [staffModal, setStaffModal] = useState(false);
  const [branchModal, setBranchModal] = useState(false);
  const [pwTarget, setPwTarget] = useState(null);
  const [newPw, setNewPw] = useState('');
  const [copied, setCopied] = useState('');

  const [staffForm, setStaffForm] = useState({
    fullName: '', username: '', password: '', role: 'vet', branchId: state.branches[0]?.id || '', phone: '', defaultCommissionPct: 20
  });
  const [branchForm, setBranchForm] = useState({ name: '', code: '', address: '', phone: '' });

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shortcuts = [
    { label: t('shortcutAdmin'), path: '/admin' },
    { label: t('shortcutVet'), path: '/vet' },
    { label: t('shortcutCashier'), path: '/cashier' }
  ];

  return (
    <div className="space-y-5">
      {/* Staff Table */}
      <div className="vs-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">{t('tab_team')}</h3>
          <button
            type="button"
            onClick={() => {
              setStaffForm({ fullName: '', username: '', password: '', role: 'vet', branchId: state.branches[0]?.id || '', phone: '', defaultCommissionPct: 20 });
              setStaffModal(true);
            }}
            className="vs-btn-primary py-2 px-3 text-xs"
          >
            <UserPlus className="w-3.5 h-3.5" /> {t('addStaff')}
          </button>
        </div>
        <div className="divide-y divide-hairline">
          {state.staff.map((s) => {
            const br = s.branchId ? state.branches.find((b) => b.id === s.branchId) : null;
            return (
              <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-ink">
                    {s.fullName} <span className="font-mono font-normal text-soft">@{s.username}</span>
                  </p>
                  <p className="text-soft mt-0.5">
                    {t(`role_${s.role}`)} • {br ? br.name : t('allBranches')}
                    {s.role === 'vet' ? ` • ${s.defaultCommissionPct}%` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPwTarget(s);
                      setNewPw('');
                    }}
                    className="vs-btn-secondary py-1 px-2 text-[11px]"
                    title={t('resetPassword')}
                  >
                    <KeyRound className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => actions.updateStaff(s.id, { active: !s.active })}
                    className={`vs-badge cursor-pointer ${s.active ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300' : 'bg-hairline text-muted'}`}
                  >
                    {s.active ? t('active') : t('inactive')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Branches */}
      <div className="vs-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <Building2 className="w-4 h-4 text-vet-700 dark:text-vet-400" /> {t('branches')}
          </h3>
          <button
            type="button"
            onClick={() => {
              setBranchForm({ name: '', code: '', address: '', phone: '' });
              setBranchModal(true);
            }}
            className="vs-btn-secondary py-2 px-3 text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> {t('addBranch')}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.branches.map((b) => (
            <div key={b.id} className="p-3.5 rounded-xl border border-hairline bg-subtle/70">
              <div className="flex items-center justify-between">
                <p className="font-bold text-sm text-ink">{b.name}</p>
                <span className="font-mono text-[11px] font-bold bg-surface border border-hairline px-2 py-0.5 rounded-lg">{b.code}</span>
              </div>
              <p className="text-xs text-soft mt-1">{b.address || '—'}</p>
              <p className="text-xs text-soft">{b.phone || ''}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Direct Shortcuts for Phones & PCs */}
      <div className="vs-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-ink">{t('shortcutsTitle')}</h3>
        <p className="text-xs text-soft">{t('shortcutsHint')}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {shortcuts.map((sc) => (
            <div key={sc.path} className="p-3 rounded-xl border border-hairline flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink">{sc.label}</p>
                <p className="text-[11px] text-soft font-mono truncate">{origin}{sc.path}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${origin}${sc.path}`);
                    setCopied(sc.path);
                    notifyToast(t('copied'));
                    setTimeout(() => setCopied(''), 1800);
                  } catch {
                    notifyToast(`${origin}${sc.path}`, 'info');
                  }
                }}
                className="vs-btn-secondary py-1.5 px-2.5 text-xs shrink-0"
              >
                {copied === sc.path ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {!isCloudMode && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Supprimer toutes les données locales et revenir à la configuration initiale ?')) {
                actions.clearLocalWorkspace();
              }
            }}
            className="vs-btn-danger text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Local Workspace
          </button>
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        open={staffModal}
        onClose={() => setStaffModal(false)}
        title={t('addStaff')}
        footer={
          <>
            <button type="button" onClick={() => setStaffModal(false)} className="vs-btn-secondary">{t('cancel')}</button>
            <button type="submit" form="add-staff-form" className="vs-btn-primary">{t('save')}</button>
          </>
        }
      >
        <form
          id="add-staff-form"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await actions.createStaff(staffForm);
            if (!res.ok) notifyToast(res.error, 'error');
            else {
              notifyToast('✓');
              setStaffModal(false);
            }
          }}
        >
          <div className="sm:col-span-2">
            <label className="vs-label">{t('fullName')} *</label>
            <input className="vs-input" value={staffForm.fullName} onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })} required />
          </div>
          <div>
            <label className="vs-label">{t('username')} *</label>
            <input className="vs-input font-mono" value={staffForm.username} onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })} required />
          </div>
          <div>
            <label className="vs-label">{t('password')} *</label>
            <input type="password" minLength={4} className="vs-input" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} required />
          </div>
          <div>
            <label className="vs-label">{t('role')}</label>
            <select className="vs-input" value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}>
              <option value="vet">{t('role_vet')}</option>
              <option value="vendor">{t('role_vendor')}</option>
              <option value="admin">{t('role_admin')}</option>
            </select>
          </div>
          <div>
            <label className="vs-label">{t('branch')}</label>
            <select className="vs-input" value={staffForm.branchId} onChange={(e) => setStaffForm({ ...staffForm, branchId: e.target.value })}>
              <option value="">{t('allBranches')}</option>
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          {staffForm.role === 'vet' && (
            <div className="sm:col-span-2">
              <label className="vs-label">{t('defaultCommissionPct')}</label>
              <input type="number" min="0" max="100" className="vs-input tabular-nums" value={staffForm.defaultCommissionPct} onChange={(e) => setStaffForm({ ...staffForm, defaultCommissionPct: e.target.value })} />
            </div>
          )}
        </form>
      </Modal>

      {/* Add Branch Modal */}
      <Modal
        open={branchModal}
        onClose={() => setBranchModal(false)}
        title={t('addBranch')}
        footer={
          <>
            <button type="button" onClick={() => setBranchModal(false)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                if (!branchForm.name.trim()) return;
                actions.upsertBranch(branchForm);
                notifyToast('✓');
                setBranchModal(false);
              }}
              className="vs-btn-primary"
            >
              {t('save')}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="vs-label">{t('branchName')} *</label>
            <input className="vs-input" value={branchForm.name} onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('branchCode')}</label>
            <input className="vs-input font-mono uppercase" value={branchForm.code} onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })} placeholder="ORN" />
          </div>
          <div>
            <label className="vs-label">{t('address')}</label>
            <input className="vs-input" value={branchForm.address} onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('phone')}</label>
            <input className="vs-input" value={branchForm.phone} onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })} />
          </div>
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={Boolean(pwTarget)}
        onClose={() => setPwTarget(null)}
        title={`${t('resetPassword')} — @${pwTarget?.username || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setPwTarget(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={async () => {
                if (newPw.length < 4) return;
                await actions.updateStaff(pwTarget.id, { newPassword: newPw });
                notifyToast('✓');
                setPwTarget(null);
              }}
              className="vs-btn-primary"
            >
              {t('save')}
            </button>
          </>
        }
      >
        <input type="password" minLength={4} className="vs-input" placeholder={t('newPassword')} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
      </Modal>
    </div>
  );
}

export function AdminAudit() {
  const { state, t, lang } = useApp();
  return (
    <div className="vs-card p-5 space-y-3">
      <h3 className="text-sm font-bold text-ink flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-vet-700 dark:text-vet-400" /> {t('auditLog')}
      </h3>
      <div className="divide-y divide-hairline">
        {state.auditLogs.length === 0 ? (
          <p className="text-xs text-soft py-4 text-center">{t('noData')}</p>
        ) : (
          state.auditLogs.slice(0, 80).map((log) => (
            <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <div>
                <span className="font-mono font-bold text-vet-800 dark:text-vet-300 me-2">{log.action}</span>
                <span className="text-muted">{log.details}</span>
              </div>
              <div className="text-[11px] text-soft shrink-0">
                {log.actor} • {formatDateTime(log.createdAt, lang)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
