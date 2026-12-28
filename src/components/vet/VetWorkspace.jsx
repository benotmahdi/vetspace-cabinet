import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Coins,
  Minus,
  PawPrint,
  Pill,
  Plus,
  Search,
  Send,
  Star,
  Stethoscope,
  Trash2,
  UserPlus,
  AlertTriangle
} from 'lucide-react';
import { AppShell } from '../shared/AppShell.jsx';
import { Modal } from '../shared/Modal.jsx';
import { QuickClientModal } from '../shared/QuickClientModal.jsx';
import { useApp } from '../../data/store.jsx';
import {
  computeLineCommission,
  computeVetCommissionSummary,
  formatDate,
  formatDateTime,
  formatDzd,
  getBranchStock,
  getDateRangeBounds,
  getExpiryStatus,
  getItemName,
  resolveCommissionPct,
  roundMoney
} from '../../utils/logic.js';

export function VetWorkspace({ onOpenInstall }) {
  const { state, currentUser, t, lang, actions, notifyToast } = useApp();
  const [activeTab, setActiveTab] = useState('new');
  const [clientModalOpen, setClientModalOpen] = useState(false);

  // Determine active branch & vet
  const branchId = currentUser?.branchId || state?.branches[0]?.id || '';
  const vets = useMemo(
    () => (state?.staff || []).filter((s) => s.role === 'vet' && s.active),
    [state?.staff]
  );
  const [selectedVetId, setSelectedVetId] = useState(() =>
    currentUser?.role === 'vet' ? currentUser.id : vets[0]?.id || currentUser?.id
  );
  const activeVet = useMemo(
    () => state?.staff.find((s) => s.id === (currentUser?.role === 'vet' ? currentUser.id : selectedVetId)) || currentUser,
    [state?.staff, currentUser, selectedVetId]
  );

  // Encounter form state
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPetId, setSelectedPetId] = useState('');
  const [linkedAptId, setLinkedAptId] = useState(null);
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatmentNotes, setTreatmentNotes] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [tempC, setTempC] = useState('');
  const [nextVisitDate, setNextVisitDate] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [serviceCatFilter, setServiceCatFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]); // [{ catalogId, qty }]
  const [historyFilter, setHistoryFilter] = useState('all');
  const [patientsSearch, setPatientsSearch] = useState('');
  const [detailPetId, setDetailPetId] = useState(null);
  const [commPeriod, setCommPeriod] = useState('month');
  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [queuePetId, setQueuePetId] = useState('');
  const [queueReason, setQueueReason] = useState('');

  const petsWithOwners = useMemo(() => {
    return (state?.pets || []).map((p) => ({
      ...p,
      owner: state.owners.find((o) => o.id === p.ownerId) || null
    }));
  }, [state?.pets, state?.owners]);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return petsWithOwners;
    return petsWithOwners.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.species.toLowerCase().includes(q) ||
        (p.breed || '').toLowerCase().includes(q) ||
        (p.owner?.fullName || '').toLowerCase().includes(q) ||
        (p.owner?.phone || '').includes(q)
    );
  }, [petsWithOwners, patientSearch]);

  const selectedPet = petsWithOwners.find((p) => p.id === selectedPetId) || null;

  const services = useMemo(
    () => (state?.catalog || []).filter((c) => c.type === 'service' && c.active),
    [state?.catalog]
  );
  const products = useMemo(
    () => (state?.catalog || []).filter((c) => c.type === 'product' && c.active),
    [state?.catalog]
  );

  const serviceCategories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category))).filter(Boolean),
    [services]
  );

  const groupedServices = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    const map = {};
    for (const s of services) {
      if (serviceCatFilter !== 'all' && s.category !== serviceCatFilter) continue;
      const display = getItemName(s, lang);
      if (q && !display.toLowerCase().includes(q) && !s.category.toLowerCase().includes(q)) continue;
      if (!map[s.category]) map[s.category] = [];
      map[s.category].push(s);
    }
    return Object.entries(map);
  }, [services, itemSearch, serviceCatFilter, lang]);

  const filteredProducts = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return products.filter((p) => {
      const display = getItemName(p, lang);
      return !q || display.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    });
  }, [products, itemSearch, lang]);

  const toggleCatalogItem = (catalogId) => {
    setSelectedItems((prev) => {
      const found = prev.find((i) => i.catalogId === catalogId);
      if (found) return prev.filter((i) => i.catalogId !== catalogId);
      return [...prev, { catalogId, qty: 1 }];
    });
  };

  const adjustItemQty = (catalogId, delta) => {
    setSelectedItems((prev) =>
      prev
        .map((i) => (i.catalogId === catalogId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const liveSummary = useMemo(() => {
    let totalDzd = 0;
    let totalCommDzd = 0;
    for (const sel of selectedItems) {
      const item = state?.catalog.find((c) => c.id === sel.catalogId);
      if (!item) continue;
      totalDzd += roundMoney(item.priceDzd) * sel.qty;
      if (item.type === 'service' && item.isCommissionable) {
        const pct = resolveCommissionPct({ vet: activeVet, item, rules: state.commissionRules });
        totalCommDzd += computeLineCommission({ unitPrice: item.priceDzd, qty: sel.qty, pct });
      }
    }
    return { totalDzd, totalCommDzd, count: selectedItems.reduce((s, i) => s + i.qty, 0) };
  }, [selectedItems, state?.catalog, state?.commissionRules, activeVet]);

  const myEncounters = useMemo(() => {
    return (state?.encounters || []).filter((e) => {
      if (currentUser?.role === 'vet' && e.vetId !== currentUser.id) return false;
      if (historyFilter !== 'all' && e.status !== historyFilter) return false;
      return true;
    });
  }, [state?.encounters, currentUser, historyFilter]);

  const queueItems = useMemo(() => {
    return (state?.appointments || []).filter((a) => a.status === 'waiting' || a.status === 'scheduled' || a.status === 'in_progress');
  }, [state?.appointments]);

  const commBounds = useMemo(() => getDateRangeBounds(commPeriod), [commPeriod]);
  const commSummary = useMemo(() => {
    if (!activeVet || !state) return null;
    return computeVetCommissionSummary({
      vet: activeVet,
      sales: state.sales,
      encounters: state.encounters,
      payouts: state.commissionPayouts,
      bounds: commBounds
    });
  }, [activeVet, state, commBounds]);

  const handleSubmitEncounter = () => {
    if (!selectedPetId) {
      notifyToast(t('selectPetFirst'), 'error');
      return;
    }
    if (!selectedItems.length) {
      notifyToast(t('noItemsSelected'), 'error');
      return;
    }
    if (!activeVet?.id) {
      notifyToast(t('role_vet'), 'error');
      return;
    }
    const created = actions.submitEncounter({
      branchId,
      vetId: activeVet.id,
      petId: selectedPetId,
      chiefComplaint,
      diagnosis,
      treatmentNotes,
      weightKg,
      temperatureC: tempC,
      nextVisitDate,
      selectedItems,
      appointmentId: linkedAptId
    });
    if (created) {
      notifyToast(`${t('encounterSent')} (${created.code})`);
      setSelectedItems([]);
      setChiefComplaint('');
      setDiagnosis('');
      setTreatmentNotes('');
      setWeightKg('');
      setTempC('');
      setNextVisitDate('');
      setSelectedPetId('');
      setLinkedAptId(null);
      setItemSearch('');
    }
  };

  const tabs = [
    { id: 'new', label: t('vet_new'), shortLabel: t('vet_new'), icon: Stethoscope },
    { id: 'history', label: t('vet_history'), shortLabel: t('vet_history'), icon: ClipboardList, badge: myEncounters.filter((e) => e.status === 'pending').length, badgeColor: 'bg-amber-500 text-white' },
    { id: 'patients', label: t('vet_patients'), shortLabel: t('vet_patients'), icon: PawPrint },
    { id: 'queue', label: t('vet_queue'), shortLabel: t('vet_queue'), icon: CalendarClock, badge: queueItems.filter((q) => q.status === 'waiting').length },
    { id: 'commissions', label: t('vet_commissions'), shortLabel: t('tab_commissions'), icon: Coins }
  ];

  const detailPet = petsWithOwners.find((p) => p.id === detailPetId) || null;
  const detailEncounters = detailPet
    ? (state?.encounters || []).filter((e) => e.petId === detailPet.id)
    : [];

  return (
    <AppShell
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title={t('vet_' + activeTab)}
      onOpenInstall={onOpenInstall}
    >
      {/* TAB 1: NEW ENCOUNTER */}
      {activeTab === 'new' && (
        <div className="space-y-5 pb-28 lg:pb-24">
          <div className="vs-card p-5 sm:p-6 bg-gradient-to-br from-surface to-accent-soft/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-ink">{t('newEncounter')}</h2>
                <p className="text-xs text-soft mt-0.5">{t('quickEncounterHint')}</p>
              </div>
              {currentUser?.role !== 'vet' && vets.length > 0 && (
                <select
                  className="vs-input sm:w-56"
                  value={selectedVetId}
                  onChange={(e) => setSelectedVetId(e.target.value)}
                >
                  {vets.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fullName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Patient picker */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 items-end">
              <div>
                <label className="vs-label">{t('selectPatient')} *</label>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-soft absolute top-3 start-3.5 pointer-events-none" />
                  <input
                    className="vs-input ps-10"
                    placeholder={t('search')}
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-2 pb-1">
                  {filteredPatients.slice(0, 12).map((p) => {
                    const active = selectedPetId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPetId(p.id);
                          setWeightKg(p.weightKg || '');
                        }}
                        className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-start transition-all ${
                          active
                            ? 'bg-vet-700 text-white border-vet-700 shadow-sm'
                            : 'bg-surface border-hairline hover:border-vet-300 text-ink'
                        }`}
                      >
                        <PawPrint className={`w-4 h-4 shrink-0 ${active ? 'text-vet-100' : 'text-vet-600'}`} />
                        <div>
                          <p className="text-xs font-bold leading-tight">{p.name}</p>
                          <p className={`text-[10px] leading-tight mt-0.5 ${active ? 'text-vet-100' : 'text-soft'}`}>
                            {t(`species_${p.species}`)} • {p.owner?.fullName || '—'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setClientModalOpen(true)}
                className="vs-btn-secondary shrink-0 h-[42px]"
              >
                <UserPlus className="w-4 h-4 text-vet-700 dark:text-vet-400" />
                {t('newOwnerPet')}
              </button>
            </div>

            {selectedPet && (
              <div className="mt-3 p-3 rounded-xl bg-surface border border-vet-200 dark:border-vet-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span className="font-bold text-vet-900 dark:text-vet-200">{selectedPet.name}</span>
                <span className="text-muted">{t(`species_${selectedPet.species}`)} {selectedPet.breed ? `• ${selectedPet.breed}` : ''}</span>
                <span className="text-muted">{selectedPet.owner?.fullName} {selectedPet.owner?.phone ? `(${selectedPet.owner.phone})` : ''}</span>
                {selectedPet.allergies && (
                  <span className="vs-badge bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/70">
                    <AlertTriangle className="w-3 h-3" /> {t('allergies')}: {selectedPet.allergies}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Clinical Notes & Vitals (comfortable single/double column on phones) */}
          <div className="vs-card p-5 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="vs-label">{t('chiefComplaint')}</label>
                <input
                  className="vs-input"
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="ex: Fièvre, rappel vaccin..."
                />
              </div>
              <div>
                <label className="vs-label">{t('weightKg')}</label>
                <input type="number" step="0.01" className="vs-input tabular-nums" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
              </div>
              <div>
                <label className="vs-label">{t('tempC')}</label>
                <input type="number" step="0.1" className="vs-input tabular-nums" value={tempC} onChange={(e) => setTempC(e.target.value)} placeholder="38.5" />
              </div>
              <div className="sm:col-span-2">
                <label className="vs-label">{t('diagnosis')}</label>
                <input className="vs-input" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
              </div>
              <div>
                <label className="vs-label">{t('treatmentNotes')}</label>
                <input className="vs-input" value={treatmentNotes} onChange={(e) => setTreatmentNotes(e.target.value)} />
              </div>
              <div>
                <label className="vs-label">{t('nextVisitDate')}</label>
                <input type="date" className="vs-input" value={nextVisitDate} onChange={(e) => setNextVisitDate(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Catalog search */}
          <div className="relative">
            <Search className="w-4 h-4 text-soft absolute top-3 start-3.5 pointer-events-none" />
            <input
              className="vs-input ps-10"
              placeholder={`${t('search')} (${t('services')} / ${t('products')})`}
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
            />
          </div>

          {/* Services Grouped by Category */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-vet-700 dark:text-vet-400" />
                {t('servicesRendered')}
              </h3>
              <span className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-full px-2.5 py-0.5 inline-flex items-center gap-1 font-semibold">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {t('commissionable')}
              </span>
            </div>

            {serviceCategories.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto flex-nowrap scrollbar-hide pb-0.5">
                <button
                  type="button"
                  onClick={() => setServiceCatFilter('all')}
                  className={`vs-chip ${serviceCatFilter === 'all' ? 'vs-chip-active' : 'vs-chip-idle'}`}
                >
                  {t('allCategories')}
                </button>
                {serviceCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCatFilter(cat)}
                    className={`vs-chip ${serviceCatFilter === cat ? 'vs-chip-active' : 'vs-chip-idle'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {groupedServices.length === 0 ? (
              <div className="vs-card p-6 text-center text-xs text-soft">{t('noData')}</div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {groupedServices.map(([category, items]) => (
                <div key={category} className="vs-card p-4 space-y-2.5">
                  <h4 className="text-xs font-bold text-soft uppercase tracking-wider">{category}</h4>
                  <div className="space-y-2">
                    {items.map((srv) => {
                      const sel = selectedItems.find((i) => i.catalogId === srv.id);
                      const pct = srv.isCommissionable
                        ? resolveCommissionPct({ vet: activeVet, item: srv, rules: state.commissionRules })
                        : 0;
                      const commAmt = srv.isCommissionable
                        ? computeLineCommission({ unitPrice: srv.priceDzd, qty: sel?.qty || 1, pct })
                        : 0;
                      return (
                        <div
                          key={srv.id}
                          onClick={() => toggleCatalogItem(srv.id)}
                          className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            sel
                              ? 'bg-accent-soft border-vet-500 shadow-sm'
                              : 'bg-surface border-hairline hover:border-vet-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-sm font-semibold text-ink">{getItemName(srv, lang)}</span>
                              {srv.isCommissionable && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 px-1.5 py-0.5 rounded-full">
                                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                                  {pct}%
                                </span>
                              )}
                            </div>
                            {srv.isCommissionable && (
                              <p className="text-[11px] text-amber-700 dark:text-amber-300/90 mt-0.5 tabular-nums">
                                +{formatDzd(commAmt, lang)}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {sel && (
                              <div className="flex items-center gap-1 bg-surface border border-vet-200 dark:border-vet-800 rounded-xl p-1" onClick={(e) => e.stopPropagation()}>
                                <button type="button" onClick={() => adjustItemQty(srv.id, -1)} className="w-8 h-8 flex items-center justify-center hover:bg-subtle rounded-lg">
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-sm font-bold w-6 text-center tabular-nums">{sel.qty}</span>
                                <button type="button" onClick={() => adjustItemQty(srv.id, 1)} className="w-8 h-8 flex items-center justify-center hover:bg-subtle rounded-lg">
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                            <span className="text-sm font-bold text-ink tabular-nums whitespace-nowrap">
                              {formatDzd(srv.priceDzd, lang)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>

          {/* Optional Medicines / Products */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Pill className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {t('medicinesUsed')} <span className="text-xs font-normal text-soft">({t('optional')})</span>
            </h3>
            {filteredProducts.length === 0 ? (
              <div className="vs-card p-6 text-center text-xs text-soft">{t('noData')}</div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredProducts.map((prod) => {
                const sel = selectedItems.find((i) => i.catalogId === prod.id);
                const stock = getBranchStock(state.branchStock, prod.id, branchId);
                const exp = getExpiryStatus(prod.expiryDate);
                return (
                  <div
                    key={prod.id}
                    onClick={() => stock > 0 && toggleCatalogItem(prod.id)}
                    className={`vs-card p-3 flex items-center justify-between gap-2 transition-all ${
                      stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-300'
                    } ${sel ? '!bg-blue-50 dark:!bg-blue-950/50 !border-blue-500' : ''}`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink truncate">{getItemName(prod, lang)}</p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                          stock <= 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : stock <= prod.minStock ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-subtle text-muted'
                        }`}>
                          {stock} {prod.unit}
                        </span>
                        {(exp.status === 'expired' || exp.status === 'critical') && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300">
                            {exp.status === 'expired' ? t('expired') : `${exp.daysLeft}${t('daysLeft')}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xs font-bold text-ink tabular-nums">{formatDzd(prod.priceDzd, lang)}</span>
                      {sel && (
                        <div className="flex items-center gap-1 bg-surface border border-blue-200 dark:border-blue-800/70 rounded-lg p-0.5" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => adjustItemQty(prod.id, -1)} className="p-0.5 hover:bg-subtle rounded">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[11px] font-bold w-4 text-center tabular-nums">{sel.qty}</span>
                          <button
                            type="button"
                            onClick={() => sel.qty < stock && adjustItemQty(prod.id, 1)}
                            className="p-0.5 hover:bg-subtle rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {/* Sticky Bottom Checkout Action Bar — clear spacing above taller phone bottom nav */}
          <div className="fixed lg:sticky bottom-[82px] lg:bottom-4 inset-x-3 lg:inset-x-auto z-20 vs-card p-4 sm:px-5 shadow-pop border-vet-200 dark:border-vet-800 flex items-center justify-between gap-3 bg-surface/95 backdrop-blur">
            <div className="min-w-0 flex items-center gap-4">
              <div>
                <p className="text-[10px] font-semibold text-soft uppercase tracking-wider">{t('netTotal')} ({liveSummary.count})</p>
                <p className="text-lg font-extrabold text-ink tabular-nums">{formatDzd(liveSummary.totalDzd, lang)}</p>
              </div>
              {liveSummary.totalCommDzd > 0 && (
                <div className="border-s border-hairline ps-4 hidden sm:block">
                  <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{t('estCommission')}</p>
                  <p className="text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums">+{formatDzd(liveSummary.totalCommDzd, lang)}</p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleSubmitEncounter}
              disabled={!selectedPetId || selectedItems.length === 0}
              className="vs-btn-primary py-3 px-5 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{t('sendToCashier')}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: MY ENCOUNTERS */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'partial', 'paid', 'cancelled'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setHistoryFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  historyFilter === f
                    ? 'bg-vet-700 text-white border-vet-700'
                    : 'bg-surface text-muted border-hairline hover:bg-subtle'
                }`}
              >
                {f === 'all' ? t('allItems') : t(`status_${f}`)}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {myEncounters.length === 0 ? (
              <div className="vs-card p-10 text-center text-sm text-soft">{t('noData')}</div>
            ) : (
              myEncounters.map((enc) => {
                const pet = state.pets.find((p) => p.id === enc.petId);
                const owner = state.owners.find((o) => o.id === enc.ownerId);
                return (
                  <div key={enc.id} className="vs-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-soft">{enc.code}</span>
                        <span className="font-bold text-sm text-ink">{pet?.name || '—'}</span>
                        <span className="text-xs text-soft">({owner?.fullName || '—'})</span>
                        <span className={`vs-badge ${
                          enc.status === 'paid' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300' :
                          enc.status === 'pending' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' :
                          enc.status === 'partial' ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300' :
                          'bg-subtle text-soft'
                        }`}>
                          {t(`status_${enc.status}`)}
                        </span>
                      </div>
                      <p className="text-[11px] text-soft">{formatDateTime(enc.createdAt, lang)}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(enc.items || []).map((it, idx) => (
                          <span key={idx} className="text-[11px] bg-subtle text-muted px-2 py-0.5 rounded-lg">
                            {it.name} ×{it.qty}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <div className="text-end">
                        <p className="text-base font-extrabold text-ink tabular-nums">{formatDzd(enc.totalDzd, lang)}</p>
                        {enc.totalCommissionDzd > 0 && (
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                            {t('estCommission')}: +{formatDzd(enc.totalCommissionDzd, lang)}
                          </p>
                        )}
                      </div>
                      {enc.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => actions.cancelEncounter(enc.id)}
                          className="vs-btn-danger py-1 px-2.5 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> {t('cancel')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PATIENTS */}
      {activeTab === 'patients' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-soft absolute top-3 start-3.5" />
              <input
                className="vs-input ps-10"
                placeholder={t('search')}
                value={patientsSearch}
                onChange={(e) => setPatientsSearch(e.target.value)}
              />
            </div>
            <button type="button" onClick={() => setClientModalOpen(true)} className="vs-btn-primary shrink-0">
              <UserPlus className="w-4 h-4" /> {t('newOwnerPet')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {petsWithOwners
              .filter((p) => {
                const q = patientsSearch.trim().toLowerCase();
                return !q || p.name.toLowerCase().includes(q) || (p.owner?.fullName || '').toLowerCase().includes(q) || (p.owner?.phone || '').includes(q);
              })
              .map((pet) => {
                const visits = (state?.encounters || []).filter((e) => e.petId === pet.id).length;
                return (
                  <div key={pet.id} className="vs-card p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-ink">{pet.name}</p>
                        <p className="text-xs text-soft">
                          {t(`species_${pet.species}`)} {pet.breed ? `• ${pet.breed}` : ''} {pet.weightKg ? `• ${pet.weightKg} kg` : ''}
                        </p>
                        <p className="text-xs text-muted mt-1">{pet.owner?.fullName} {pet.owner?.phone ? `• ${pet.owner.phone}` : ''}</p>
                      </div>
                      <span className="vs-badge bg-accent-soft text-vet-800 dark:text-vet-300">{visits}</span>
                    </div>
                    {pet.allergies && (
                      <span className="vs-badge bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 w-fit">
                        <AlertTriangle className="w-3 h-3" /> {pet.allergies}
                      </span>
                    )}
                    <div className="flex gap-2 pt-2 border-t border-hairline mt-auto">
                      <button
                        type="button"
                        onClick={() => setDetailPetId(pet.id)}
                        className="vs-btn-secondary flex-1 py-1.5 text-xs"
                      >
                        {t('history')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPetId(pet.id);
                          setWeightKg(pet.weightKg || '');
                          setActiveTab('new');
                        }}
                        className="vs-btn-primary flex-1 py-1.5 text-xs"
                      >
                        {t('startEncounter')}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 4: WAITING QUEUE & FOLLOW-UPS */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => setQueueModalOpen(true)} className="vs-btn-primary">
              <Plus className="w-4 h-4" /> {t('checkIn')}
            </button>
          </div>
          {queueItems.length === 0 ? (
            <div className="vs-card p-10 text-center text-sm text-soft">{t('emptyQueue')}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {queueItems.map((apt) => {
                const pet = state.pets.find((p) => p.id === apt.petId);
                const owner = state.owners.find((o) => o.id === apt.ownerId);
                return (
                  <div key={apt.id} className="vs-card p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-ink">{pet?.name || '—'}</span>
                        <span className={`vs-badge ${apt.status === 'waiting' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'}`}>
                          {t(`status_${apt.status}`)}
                        </span>
                      </div>
                      <p className="text-xs text-muted">{owner?.fullName} • {apt.reason}</p>
                      <p className="text-[11px] text-soft">{formatDate(apt.scheduledAt, lang)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPetId(apt.petId);
                        setWeightKg(pet?.weightKg || '');
                        setChiefComplaint(apt.reason || '');
                        setLinkedAptId(apt.id);
                        setActiveTab('new');
                      }}
                      className="vs-btn-primary py-2 px-3.5 text-xs shrink-0"
                    >
                      {t('startEncounter')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: MY COMMISSIONS */}
      {activeTab === 'commissions' && commSummary && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['today', '7d', 'month', 'all'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCommPeriod(p)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  commPeriod === p ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline'
                }`}
              >
                {p === 'today' ? t('today') : p === '7d' ? t('days7') : p === 'month' ? t('thisMonth') : t('allTime')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="vs-card p-4">
              <p className="text-xs text-soft font-medium">{t('grossServices')}</p>
              <p className="text-xl font-extrabold text-ink mt-1 tabular-nums">{formatDzd(commSummary.grossServicesDzd, lang)}</p>
            </div>
            <div className="vs-card p-4">
              <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">{t('earned')}</p>
              <p className="text-xl font-extrabold text-amber-700 dark:text-amber-300 mt-1 tabular-nums">{formatDzd(commSummary.earnedCommissionDzd, lang)}</p>
            </div>
            <div className="vs-card p-4">
              <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">{t('paidOut')}</p>
              <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">{formatDzd(commSummary.lifetimePaidDzd, lang)}</p>
            </div>
            <div className="vs-card p-4 bg-accent-soft border-vet-200 dark:border-vet-800">
              <p className="text-xs text-vet-800 dark:text-vet-300 font-semibold">{t('dueToPay')}</p>
              <p className="text-xl font-extrabold text-vet-900 dark:text-vet-200 mt-1 tabular-nums">{formatDzd(commSummary.balanceDueDzd, lang)}</p>
              {commSummary.pendingCommissionDzd > 0 && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 tabular-nums">
                  + {formatDzd(commSummary.pendingCommissionDzd, lang)} ({t('pendingCheckout')})
                </p>
              )}
            </div>
          </div>

          <div className="vs-card p-4">
            <h3 className="text-sm font-bold text-ink mb-3">{t('payoutHistory')}</h3>
            <div className="divide-y divide-hairline">
              {state.commissionPayouts.filter((p) => p.vetId === activeVet.id).length === 0 ? (
                <p className="text-xs text-soft py-4 text-center">{t('noData')}</p>
              ) : (
                state.commissionPayouts
                  .filter((p) => p.vetId === activeVet.id)
                  .map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-ink">{p.periodLabel || t(`method_${p.method}`)}</p>
                        <p className="text-xs text-soft">{formatDateTime(p.createdAt, lang)} {p.note ? `• ${p.note}` : ''}</p>
                      </div>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">+{formatDzd(p.amountDzd, lang)}</span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Owner & Pet Modal */}
      <QuickClientModal
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        requirePet
        defaultBranchId={branchId}
        onCreated={(res) => {
          if (res?.pet?.id) {
            setSelectedPetId(res.pet.id);
            setWeightKg(res.pet.weightKg || '');
          }
        }}
      />

      {/* Pet Medical History Modal */}
      <Modal
        open={Boolean(detailPet)}
        onClose={() => setDetailPetId(null)}
        title={detailPet ? `${detailPet.name} — ${detailPet.owner?.fullName || ''}` : ''}
        subtitle={detailPet ? `${t(`species_${detailPet.species}`)} ${detailPet.breed ? `• ${detailPet.breed}` : ''}` : ''}
      >
        {detailPet && (
          <div className="space-y-4">
            {detailPet.allergies && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 text-xs text-rose-700 dark:text-rose-300 font-semibold">
                {t('allergies')}: {detailPet.allergies}
              </div>
            )}
            <div className="space-y-2.5">
              {detailEncounters.length === 0 ? (
                <p className="text-xs text-soft text-center py-6">{t('noData')}</p>
              ) : (
                detailEncounters.map((e) => (
                  <div key={e.id} className="p-3 rounded-xl border border-hairline bg-subtle/70 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink">{e.code} • {formatDate(e.createdAt, lang)}</span>
                      <span className="font-bold tabular-nums">{formatDzd(e.totalDzd, lang)}</span>
                    </div>
                    {e.diagnosis && <p className="text-muted">{t('diagnosis')}: {e.diagnosis}</p>}
                    {e.treatmentNotes && <p className="text-muted">{t('treatmentNotes')}: {e.treatmentNotes}</p>}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {(e.items || []).map((i, idx) => (
                        <span key={idx} className="bg-surface border border-hairline px-2 py-0.5 rounded-lg text-[10px]">
                          {i.name} ×{i.qty}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Queue Check-in Modal */}
      <Modal
        open={queueModalOpen}
        onClose={() => setQueueModalOpen(false)}
        title={t('checkIn')}
        footer={
          <>
            <button type="button" onClick={() => setQueueModalOpen(false)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                const pet = state.pets.find((p) => p.id === queuePetId);
                if (!pet) return;
                actions.createAppointment({
                  branchId,
                  ownerId: pet.ownerId,
                  petId: pet.id,
                  vetId: activeVet?.id,
                  reason: queueReason || 'Consultation',
                  status: 'waiting'
                });
                notifyToast('✓');
                setQueueModalOpen(false);
                setQueuePetId('');
                setQueueReason('');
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
            <label className="vs-label">{t('selectPatient')}</label>
            <select className="vs-input" value={queuePetId} onChange={(e) => setQueuePetId(e.target.value)}>
              <option value="">—</option>
              {petsWithOwners.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.owner?.fullName})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="vs-label">{t('chiefComplaint')}</label>
            <input className="vs-input" value={queueReason} onChange={(e) => setQueueReason(e.target.value)} placeholder="Vaccination, contrôle..." />
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
