import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Minus,
  Package,
  Plus,
  Printer,
  ReceiptText,
  Search,
  ShoppingCart,
  Trash2,
  UserPlus,
  Wallet,
  X
} from 'lucide-react';
import { AppShell } from '../shared/AppShell.jsx';
import { Modal } from '../shared/Modal.jsx';
import { QuickClientModal } from '../shared/QuickClientModal.jsx';
import { ReceiptModal } from '../shared/ReceiptModal.jsx';
import { useApp } from '../../data/store.jsx';
import {
  computeSaleTotals,
  formatDate,
  formatDateTime,
  formatDzd,
  getBranchStock,
  getExpiryStatus,
  getItemName
} from '../../utils/logic.js';

export function CashierPOS({ onOpenInstall }) {
  const { state, currentUser, t, lang, actions, notifyToast } = useApp();
  const [branchId, setBranchId] = useState(
    () => currentUser?.branchId || state?.branches[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cart, setCart] = useState([]);
  const [loadedEncounterId, setLoadedEncounterId] = useState(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [selectedPetId, setSelectedPetId] = useState(null);
  const [discountDzd, setDiscountDzd] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paidInput, setPaidInput] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [receiptSale, setReceiptSale] = useState(null);
  const [quickClientOpen, setQuickClientOpen] = useState(false);
  const [salesFilter, setSalesFilter] = useState('all');
  const [debtModalSale, setDebtModalSale] = useState(null);
  const [debtAmount, setDebtAmount] = useState('');
  const [debtMethod, setDebtMethod] = useState('cash');

  const effectiveBranch = currentUser?.role === 'admin' ? branchId : currentUser?.branchId || branchId;

  const pendingEncounters = useMemo(
    () =>
      (state?.encounters || []).filter(
        (e) => e.status === 'pending' && (!effectiveBranch || effectiveBranch === 'all' || e.branchId === effectiveBranch)
      ),
    [state?.encounters, effectiveBranch]
  );

  const products = useMemo(
    () => (state?.catalog || []).filter((c) => c.type === 'product' && c.active),
    [state?.catalog]
  );

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        getItemName(p, lang).toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.batchNumber || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, lang]);

  const branchSales = useMemo(() => {
    return (state?.sales || []).filter((s) => {
      if (effectiveBranch !== 'all' && s.branchId !== effectiveBranch) return false;
      if (salesFilter === 'unpaid') return s.status !== 'cancelled' && s.dueDzd > 0;
      if (salesFilter === 'paid') return s.status !== 'cancelled' && s.dueDzd === 0;
      return true;
    });
  }, [state?.sales, effectiveBranch, salesFilter]);

  const addProductToCart = (prod) => {
    const targetBranch = effectiveBranch === 'all' ? state.branches[0]?.id : effectiveBranch;
    const stock = getBranchStock(state.branchStock, prod.id, targetBranch);
    if (stock <= 0) {
      notifyToast(t('outOfStock'), 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.catalogId === prod.id && i.type === 'product');
      if (existing) {
        if (existing.qty >= stock) {
          notifyToast(t('insufficientStock'), 'error');
          return prev;
        }
        return prev.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          catalogId: prod.id,
          type: 'product',
          name: getItemName(prod, lang),
          category: prod.category,
          unitPriceDzd: prod.priceDzd,
          costDzd: prod.costDzd || 0,
          qty: 1
        }
      ];
    });
  };

  const loadEncounterIntoCart = (enc) => {
    setLoadedEncounterId(enc.id);
    setSelectedOwnerId(enc.ownerId || '');
    setSelectedPetId(enc.petId || null);
    setCart(
      (enc.items || []).map((it) => ({
        ...it
      }))
    );
    setDiscountDzd('');
    setPaidInput('');
    setPaymentMethod('cash');
    setMobileCartOpen(true);
    notifyToast(`${enc.code} → ${t('pos_cart')}`);
  };

  const quickCheckoutEncounter = (enc) => {
    const res = actions.checkoutSale({
      branchId: enc.branchId,
      encounterId: enc.id,
      ownerId: enc.ownerId,
      petId: enc.petId,
      items: enc.items,
      paymentMethod: 'cash',
      paidDzd: enc.totalDzd
    });
    if (!res.ok) {
      notifyToast(res.error || 'Error', 'error');
      return;
    }
    notifyToast(t('saleCompleted'));
    setReceiptSale(res.sale);
  };

  const updateCartQty = (idx, delta) => {
    const targetBranch = effectiveBranch === 'all' ? state.branches[0]?.id : effectiveBranch;
    setCart((prev) =>
      prev
        .map((it, i) => {
          if (i !== idx) return it;
          const next = it.qty + delta;
          if (next <= 0) return null;
          if (it.type === 'product' && delta > 0) {
            const avail = getBranchStock(state.branchStock, it.catalogId, targetBranch);
            if (next > avail) {
              notifyToast(t('insufficientStock'), 'error');
              return it;
            }
          }
          return { ...it, qty: next };
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => {
    setCart([]);
    setLoadedEncounterId(null);
    setSelectedOwnerId('');
    setSelectedPetId(null);
    setDiscountDzd('');
    setPaidInput('');
    setPaymentMethod('cash');
  };

  const totals = useMemo(
    () =>
      computeSaleTotals({
        items: cart,
        discountDzd: Number(discountDzd) || 0,
        paidDzd: paymentMethod === 'credit' ? (paidInput === '' ? 0 : Number(paidInput)) : paidInput === '' ? null : Number(paidInput),
        paymentMethod
      }),
    [cart, discountDzd, paidInput, paymentMethod]
  );

  const handleFinalizeSale = () => {
    const targetBranch = effectiveBranch === 'all' ? state.branches[0]?.id : effectiveBranch;
    const res = actions.checkoutSale({
      branchId: targetBranch,
      encounterId: loadedEncounterId,
      ownerId: selectedOwnerId || null,
      petId: selectedPetId,
      items: cart,
      discountDzd: Number(discountDzd) || 0,
      paymentMethod,
      paidDzd: paymentMethod === 'credit' ? (paidInput === '' ? 0 : Number(paidInput)) : paidInput === '' ? null : Number(paidInput)
    });
    if (!res.ok) {
      notifyToast(res.error || 'Error', 'error');
      return;
    }
    notifyToast(t('saleCompleted'));
    clearCart();
    setMobileCartOpen(false);
    setReceiptSale(res.sale);
  };

  const tabs = [
    { id: 'pending', label: t('pos_pending'), shortLabel: t('pos_pending'), icon: ClipboardCheck, badge: pendingEncounters.length, badgeColor: 'bg-amber-500 text-white' },
    { id: 'products', label: t('pos_products'), shortLabel: t('pos_products'), icon: Package },
    { id: 'history', label: t('pos_history'), shortLabel: t('tab_sales'), icon: ReceiptText }
  ];

  const cartPanelContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3.5 border-b border-hairline flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-vet-700 dark:text-vet-400" /> {t('pos_cart')}
          </h3>
          {loadedEncounterId && (
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
              {state.encounters.find((e) => e.id === loadedEncounterId)?.code}
            </p>
          )}
        </div>
        {cart.length > 0 && (
          <button type="button" onClick={clearCart} className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline">
            {t('clearCart')}
          </button>
        )}
      </div>

      {/* Customer selector */}
      <div className="px-4 pt-3 flex items-center gap-2">
        <select
          className="vs-input py-2 text-xs flex-1"
          value={selectedOwnerId}
          onChange={(e) => setSelectedOwnerId(e.target.value)}
        >
          <option value="">{t('walkInClient')} ({t('customerOptional')})</option>
          {(state?.owners || []).map((o) => (
            <option key={o.id} value={o.id}>
              {o.fullName} {o.phone ? `(${o.phone})` : ''}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setQuickClientOpen(true)}
          className="p-2 rounded-xl border border-hairline hover:bg-subtle text-vet-700 dark:text-vet-400 shrink-0"
          title={t('addOwner')}
        >
          <UserPlus className="w-4 h-4" />
        </button>
      </div>

      {/* Line items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin min-h-[160px]">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 text-soft">
            <ShoppingCart className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-xs max-w-[210px]">{t('emptyCart')}</p>
          </div>
        ) : (
          cart.map((it, idx) => (
            <div key={`${it.catalogId}-${idx}`} className="p-2.5 rounded-xl border border-hairline bg-subtle/60 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-ink truncate">{it.name}</p>
                <p className="text-[11px] text-soft tabular-nums">{formatDzd(it.unitPriceDzd, lang)}</p>
              </div>
              <div className="flex items-center gap-1 bg-surface border border-hairline rounded-lg p-0.5 shrink-0">
                <button type="button" onClick={() => updateCartQty(idx, -1)} className="p-1 hover:bg-subtle rounded">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold w-5 text-center tabular-nums">{it.qty}</span>
                <button type="button" onClick={() => updateCartQty(idx, 1)} className="p-1 hover:bg-subtle rounded">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <span className="text-xs font-bold text-ink tabular-nums w-20 text-end shrink-0">
                {formatDzd(it.unitPriceDzd * it.qty, lang)}
              </span>
              <button
                type="button"
                onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                className="text-soft hover:text-rose-600 dark:text-rose-400 p-0.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Totals & Payment */}
      <div className="p-4 sm:p-5 border-t border-hairline bg-subtle/70 space-y-3.5 pb-safe">
        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
          <div>
            <label className="vs-label mb-1">{t('discount')}</label>
            <input
              type="number"
              min="0"
              className="vs-input py-2.5 sm:py-1.5 tabular-nums"
              value={discountDzd}
              onChange={(e) => setDiscountDzd(e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <label className="vs-label mb-1">{t('amountPaid')}</label>
            <input
              type="number"
              min="0"
              className="vs-input py-2.5 sm:py-1.5 tabular-nums"
              value={paidInput}
              onChange={(e) => setPaidInput(e.target.value)}
              placeholder={paymentMethod === 'credit' ? '0' : String(totals.netTotalDzd)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'cash', icon: Banknote, label: t('method_cash') },
            { id: 'card', icon: CreditCard, label: 'CIB' },
            { id: 'transfer', icon: Wallet, label: 'Baridi' },
            { id: 'credit', icon: AlertTriangle, label: t('remaining') }
          ].map((m) => {
            const Icon = m.icon;
            const active = paymentMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMethod(m.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs sm:text-[10px] font-semibold min-h-[48px] transition-all ${
                  active ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline hover:bg-subtle'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="truncate max-w-full">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1 text-xs pt-1">
          <div className="flex justify-between font-bold text-base text-ink">
            <span>{t('netTotal')}</span>
            <span className="tabular-nums text-vet-800 dark:text-vet-300">{formatDzd(totals.netTotalDzd, lang)}</span>
          </div>
          {totals.changeDzd > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-300 font-semibold">
              <span>{t('changeDue')}</span>
              <span className="tabular-nums">{formatDzd(totals.changeDzd, lang)}</span>
            </div>
          )}
          {totals.dueDzd > 0 && (
            <div className="flex justify-between text-rose-700 dark:text-rose-300 font-semibold">
              <span>{t('remainingDue')}</span>
              <span className="tabular-nums">{formatDzd(totals.dueDzd, lang)}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleFinalizeSale}
          disabled={cart.length === 0}
          className="vs-btn-primary w-full py-3"
        >
          <CheckCircle2 className="w-4 h-4" />
          {t('finalizeSale')}
        </button>
      </div>
    </div>
  );

  return (
    <AppShell
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title={t('pos_' + activeTab)}
      onOpenInstall={onOpenInstall}
      branchId={branchId}
      onBranchChange={setBranchId}
      showBranchSelector={currentUser?.role === 'admin'}
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-4 items-start">
        {/* Main Left Area */}
        <div className="space-y-4 min-w-0">
          {/* PENDING VET ENCOUNTERS */}
          {activeTab === 'pending' && (
            <div className="space-y-3">
              {pendingEncounters.length === 0 ? (
                <div className="vs-card p-12 text-center text-sm text-soft">{t('emptyPending')}</div>
              ) : (
                pendingEncounters.map((enc) => {
                  const pet = state.pets.find((p) => p.id === enc.petId);
                  const owner = state.owners.find((o) => o.id === enc.ownerId);
                  const vet = state.staff.find((s) => s.id === enc.vetId);
                  return (
                    <div key={enc.id} className="vs-card p-4 border-s-4 border-s-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-soft">{enc.code}</span>
                          <span className="font-bold text-ink">{pet?.name || '—'}</span>
                          <span className="text-xs text-soft">({owner?.fullName || '—'})</span>
                        </div>
                        <p className="text-xs text-muted">{t('attendingVet')}: <strong>{vet?.fullName || '—'}</strong> • {formatDateTime(enc.createdAt, lang)}</p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {(enc.items || []).map((it, i) => (
                            <span key={i} className={`text-[11px] px-2 py-0.5 rounded-lg font-medium ${
                              it.type === 'service' ? 'bg-accent-soft text-vet-800 dark:text-vet-300' : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                            }`}>
                              {it.name} ×{it.qty}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col sm:items-end gap-2.5 shrink-0 w-full sm:w-auto">
                        <p className="text-xl font-extrabold text-ink tabular-nums">{formatDzd(enc.totalDzd, lang)}</p>
                        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                          <button type="button" onClick={() => loadEncounterIntoCart(enc)} className="vs-btn-secondary py-2 px-3 text-xs">
                            {t('loadIntoCart')}
                          </button>
                          <button type="button" onClick={() => quickCheckoutEncounter(enc)} className="vs-btn-primary py-2 px-3.5 text-xs">
                            {t('checkoutNow')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* WALK-IN PHARMACY */}
          {activeTab === 'products' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-soft absolute top-3 start-3.5" />
                  <input
                    className="vs-input ps-10"
                    placeholder={`${t('search')} (${t('itemName')} / ${t('sku')} / ${t('batchNumber')})`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      categoryFilter === cat ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline hover:bg-subtle'
                    }`}
                  >
                    {cat === 'all' ? t('allItems') : cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 gap-3.5">
                {filteredProducts.map((prod) => {
                  const targetBranch = effectiveBranch === 'all' ? state.branches[0]?.id : effectiveBranch;
                  const stock = getBranchStock(state.branchStock, prod.id, targetBranch);
                  const exp = getExpiryStatus(prod.expiryDate);
                  const inCartQty = cart.find((i) => i.catalogId === prod.id && i.type === 'product')?.qty || 0;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => addProductToCart(prod)}
                      disabled={stock <= 0}
                      className={`vs-card p-3.5 text-start flex flex-col justify-between gap-2 transition-all relative ${
                        stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'hover:border-vet-400 hover:shadow-soft active:scale-[0.98]'
                      } ${inCartQty > 0 ? '!border-vet-500 ring-1 ring-vet-200' : ''}`}
                    >
                      {inCartQty > 0 && (
                        <span className="absolute top-2.5 end-2.5 w-6 h-6 rounded-full bg-vet-700 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                          {inCartQty}
                        </span>
                      )}
                      <div>
                        <p className="text-[10px] font-semibold text-soft uppercase">{prod.category}</p>
                        <p className="text-sm font-bold text-ink mt-0.5 leading-snug pe-6">{getItemName(prod, lang)}</p>
                        {prod.batchNumber && <p className="text-[10px] text-soft mt-1 font-mono">Lot: {prod.batchNumber}</p>}
                      </div>
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className={`vs-badge tabular-nums ${
                            stock <= 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : stock <= prod.minStock ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                          }`}>
                            {stock} {prod.unit}
                          </span>
                          {(exp.status === 'expired' || exp.status === 'critical') && (
                            <span className="vs-badge bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300">
                              {exp.status === 'expired' ? t('expired') : `${exp.daysLeft}${t('daysLeft')}`}
                            </span>
                          )}
                        </div>
                        <p className="text-base font-extrabold text-vet-800 dark:text-vet-300 tabular-nums">{formatDzd(prod.priceDzd, lang)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SALES & CREDITS HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                {[
                  { id: 'all', label: t('allItems') },
                  { id: 'unpaid', label: t('unpaidCredits') },
                  { id: 'paid', label: t('status_paid') }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSalesFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                      salesFilter === f.id ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="space-y-2.5">
                {branchSales.length === 0 ? (
                  <div className="vs-card p-10 text-center text-sm text-soft">{t('noData')}</div>
                ) : (
                  branchSales.map((s) => {
                    const owner = s.ownerId ? state.owners.find((o) => o.id === s.ownerId) : null;
                    return (
                      <div key={s.id} className="vs-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-soft">{s.code}</span>
                            <span className="font-bold text-sm text-ink">{owner?.fullName || t('walkInClient')}</span>
                            <span className={`vs-badge ${
                              s.status === 'cancelled' ? 'bg-subtle text-soft' :
                              s.dueDzd > 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {s.status === 'cancelled' ? t('status_cancelled') : t(`status_${s.paymentStatus}`)}
                            </span>
                          </div>
                          <p className="text-[11px] text-soft">{formatDateTime(s.createdAt, lang)} • {t(`method_${s.paymentMethod}`)}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-end">
                            <p className="text-sm font-extrabold text-ink tabular-nums">{formatDzd(s.netTotalDzd, lang)}</p>
                            {s.dueDzd > 0 && (
                              <p className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">{t('remaining')}: {formatDzd(s.dueDzd, lang)}</p>
                            )}
                          </div>
                          {s.status !== 'cancelled' && s.dueDzd > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setDebtModalSale(s);
                                setDebtAmount(String(s.dueDzd));
                              }}
                              className="vs-btn-primary py-1.5 px-3 text-xs"
                            >
                              {t('collectPayment')}
                            </button>
                          )}
                          <button type="button" onClick={() => setReceiptSale(s)} className="vs-btn-secondary py-1.5 px-2.5 text-xs">
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Persistent Cart Sidebar */}
        <div className="hidden xl:block sticky top-20 h-[calc(100dvh-6.5rem)] vs-card overflow-hidden">
          {cartPanelContent}
        </div>
      </div>

      {/* Mobile Floating Cart Trigger — positioned cleanly above bottom nav */}
      <div className="xl:hidden fixed bottom-[86px] inset-x-4 z-20 flex justify-end pointer-events-none">
        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="pointer-events-auto vs-btn-primary rounded-full py-3 px-5 shadow-pop"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="tabular-nums">{cart.reduce((s, i) => s + i.qty, 0)}</span>
            <span className="opacity-70">•</span>
            <span className="tabular-nums">{formatDzd(totals.netTotalDzd, lang)}</span>
          </button>
        )}
      </div>

      {/* Mobile Cart Drawer */}
      {mobileCartOpen && (
        <div className="xl:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-end">
          <div className="w-full max-h-[90dvh] bg-surface rounded-t-3xl shadow-pop flex flex-col overflow-hidden">
            <div className="flex justify-end px-4 pt-3">
              <button type="button" onClick={() => setMobileCartOpen(false)} className="p-1.5 rounded-lg hover:bg-subtle">
                <X className="w-5 h-5 text-soft" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{cartPanelContent}</div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal sale={receiptSale} open={Boolean(receiptSale)} onClose={() => setReceiptSale(null)} />

      {/* Quick Owner Modal */}
      <QuickClientModal
        open={quickClientOpen}
        onClose={() => setQuickClientOpen(false)}
        defaultBranchId={effectiveBranch === 'all' ? state?.branches[0]?.id : effectiveBranch}
        onCreated={(res) => {
          if (res?.owner?.id) setSelectedOwnerId(res.owner.id);
        }}
      />

      {/* Collect Debt Payment Modal */}
      <Modal
        open={Boolean(debtModalSale)}
        onClose={() => setDebtModalSale(null)}
        title={`${t('collectPayment')} — ${debtModalSale?.code || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setDebtModalSale(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                const res = actions.recordDebtPayment(debtModalSale.id, Number(debtAmount), debtMethod);
                if (res?.ok) {
                  notifyToast(t('paymentRecorded'));
                  setDebtModalSale(null);
                }
              }}
              className="vs-btn-primary"
            >
              {t('confirm')}
            </button>
          </>
        }
      >
        {debtModalSale && (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              {t('remainingDue')}: <strong className="text-rose-700 dark:text-rose-300 tabular-nums">{formatDzd(debtModalSale.dueDzd, lang)}</strong>
            </p>
            <div>
              <label className="vs-label">{t('amountPaid')}</label>
              <input type="number" min="1" max={debtModalSale.dueDzd} className="vs-input tabular-nums" value={debtAmount} onChange={(e) => setDebtAmount(e.target.value)} />
            </div>
            <div>
              <label className="vs-label">{t('paymentMethod')}</label>
              <select className="vs-input" value={debtMethod} onChange={(e) => setDebtMethod(e.target.value)}>
                <option value="cash">{t('method_cash')}</option>
                <option value="card">{t('method_card')}</option>
                <option value="transfer">{t('method_transfer')}</option>
              </select>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
