import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Search,
  Star,
  Stethoscope
} from 'lucide-react';
import { Modal } from '../shared/Modal.jsx';
import {
  CategorySelector,
  SegmentedToggle,
  ToggleSwitch,
  UnitSelector
} from '../shared/Selectors.jsx';
import { useApp } from '../../data/store.jsx';
import {
  downloadCsv,
  formatDateTime,
  formatDzd,
  getBranchStock,
  getExpiryStatus,
  getItemName
} from '../../utils/logic.js';

const EMPTY_FORM = {
  type: 'product',
  sku: '',
  nameFr: '',
  nameAr: '',
  nameEn: '',
  category: '',
  priceDzd: '',
  costDzd: '',
  minStock: 5,
  unit: 'boîte',
  batchNumber: '',
  expiryDate: '',
  supplier: '',
  isCommissionable: false,
  defaultCommissionPct: 20,
  initialStock: 10,
  branchId: ''
};

export function AdminCatalog({ branchId }) {
  const { state, t, lang, actions, notifyToast } = useApp();
  const [subTab, setSubTab] = useState('products'); // 'products' | 'services' | 'movements'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'low' | 'expiring'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [restockItem, setRestockItem] = useState(null);
  const [restockForm, setRestockForm] = useState({ branchId: '', deltaQty: '', supplier: '', batchNumber: '', expiryDate: '', unitCostDzd: '', note: '' });
  const [transferItem, setTransferItem] = useState(null);
  const [transferForm, setTransferForm] = useState({ fromBranchId: '', toBranchId: '', qty: '', note: '' });

  const activeTypeCategories = useMemo(() => {
    const targetType = subTab === 'services' ? 'service' : 'product';
    return Array.from(new Set(state.catalog.filter((c) => c.type === targetType).map((c) => c.category))).filter(Boolean);
  }, [state.catalog, subTab]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.catalog.filter((c) => {
      if (subTab === 'products' && c.type !== 'product') return false;
      if (subTab === 'services' && c.type !== 'service') return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (q && !getItemName(c, lang).toLowerCase().includes(q) && !c.category.toLowerCase().includes(q) && !(c.sku || '').toLowerCase().includes(q)) {
        return false;
      }
      if (subTab === 'products') {
        const qty = getBranchStock(state.branchStock, c.id, branchId);
        const exp = getExpiryStatus(c.expiryDate);
        if (filterMode === 'low' && qty > c.minStock) return false;
        if (filterMode === 'expiring' && exp.status !== 'expired' && exp.status !== 'critical' && exp.status !== 'warning') return false;
      }
      return true;
    });
  }, [state.catalog, state.branchStock, subTab, search, filterMode, categoryFilter, branchId, lang]);

  const openNew = (type) => {
    setForm({
      ...EMPTY_FORM,
      type,
      category: type === 'service' ? 'Consultation' : 'Médicaments',
      unit: type === 'service' ? 'acte' : 'boîte',
      isCommissionable: type === 'service',
      branchId: branchId !== 'all' ? branchId : state.branches[0]?.id || ''
    });
    setEditorOpen(true);
  };

  const openEdit = (item) => {
    setForm({
      ...item,
      nameFr: item.nameFr || item.name,
      nameAr: item.nameAr || item.name,
      nameEn: item.nameEn || item.name,
      initialStock: '',
      branchId: branchId !== 'all' ? branchId : state.branches[0]?.id || ''
    });
    setEditorOpen(true);
  };

  const saveItem = (e) => {
    e.preventDefault();
    if (!form.nameFr.trim()) return;
    actions.upsertCatalogItem(form);
    notifyToast(t('save') + ' ✓');
    setEditorOpen(false);
  };

  const exportCatalog = () => {
    const headers = ['SKU', 'Type', 'Name', 'Category', 'Price DZD', 'Cost DZD', 'Stock', 'Batch', 'Expiry', 'Commissionable', 'Default %'];
    const rows = state.catalog.map((c) => [
      c.sku,
      c.type,
      getItemName(c, lang),
      c.category,
      c.priceDzd,
      c.costDzd,
      c.type === 'product' ? getBranchStock(state.branchStock, c.id, branchId) : '-',
      c.batchNumber,
      c.expiryDate,
      c.isCommissionable ? 'YES' : 'NO',
      c.defaultCommissionPct
    ]);
    downloadCsv(`vetspace-catalog-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 flex-wrap">
        <SegmentedToggle
          value={subTab}
          onChange={(val) => {
            setSubTab(val);
            setCategoryFilter('all');
          }}
          options={[
            { value: 'products', label: t('products'), icon: Package, count: state.catalog.filter((c) => c.type === 'product').length },
            { value: 'services', label: t('services'), icon: Stethoscope, count: state.catalog.filter((c) => c.type === 'service').length },
            { value: 'movements', label: t('stockMovements'), icon: RefreshCw }
          ]}
        />

        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
          <button type="button" onClick={exportCatalog} className="vs-btn-secondary py-2 px-3 text-xs whitespace-nowrap col-span-2 sm:col-span-1">
            <Download className="w-3.5 h-3.5" /> {t('exportCsv')}
          </button>
          <button type="button" onClick={() => openNew('service')} className="vs-btn-secondary py-2 px-3 text-xs whitespace-nowrap">
            <Plus className="w-3.5 h-3.5" /> {t('addService')}
          </button>
          <button type="button" onClick={() => openNew('product')} className="vs-btn-primary py-2 px-3 text-xs whitespace-nowrap">
            <Plus className="w-3.5 h-3.5" /> {t('addProduct')}
          </button>
        </div>
      </div>

      {subTab !== 'movements' && (
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-soft absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input className="vs-input ps-10" placeholder={t('search')} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {subTab === 'products' && (
              <SegmentedToggle
                size="sm"
                value={filterMode}
                onChange={setFilterMode}
                options={[
                  { value: 'all', label: t('allItems') },
                  { value: 'low', label: t('lowStock') },
                  { value: 'expiring', label: t('expiringSoon') }
                ]}
              />
            )}
          </div>
          {activeTypeCategories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto flex-nowrap scrollbar-hide pb-0.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`vs-chip ${categoryFilter === 'all' ? 'vs-chip-active' : 'vs-chip-idle'}`}
              >
                {t('allCategories')}
              </button>
              {activeTypeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`vs-chip ${categoryFilter === cat ? 'vs-chip-active' : 'vs-chip-idle'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'movements' ? (
        <div className="vs-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-subtle border-b border-hairline text-soft">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Date</th>
                <th className="px-4 py-3 text-start font-semibold">{t('itemName')}</th>
                <th className="px-4 py-3 text-start font-semibold">{t('branch')}</th>
                <th className="px-4 py-3 text-center font-semibold">Δ</th>
                <th className="px-4 py-3 text-start font-semibold">{t('reason')}</th>
                <th className="px-4 py-3 text-start font-semibold">{t('notes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {state.stockMovements.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-soft">{t('noData')}</td>
                </tr>
              )}
              {state.stockMovements.slice(0, 60).map((m) => {
                const prod = state.catalog.find((c) => c.id === m.productId);
                const br = state.branches.find((b) => b.id === m.branchId);
                return (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 text-soft whitespace-nowrap">{formatDateTime(m.createdAt, lang)}</td>
                    <td className="px-4 py-2.5 font-semibold text-ink">{prod ? getItemName(prod, lang) : m.productId}</td>
                    <td className="px-4 py-2.5 text-muted">{br?.code || '—'}</td>
                    <td className={`px-4 py-2.5 text-center font-bold tabular-nums ${m.deltaQty > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                      {m.deltaQty > 0 ? `+${m.deltaQty}` : m.deltaQty}
                    </td>
                    <td className="px-4 py-2.5 text-muted">{m.reason}</td>
                    <td className="px-4 py-2.5 text-soft">{m.note || m.supplier || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {/* Mobile spacious cards */}
          <div className="md:hidden space-y-3">
            {filteredItems.length === 0 ? (
              <div className="vs-card p-8 text-center text-xs text-soft">{t('noData')}</div>
            ) : (
              filteredItems.map((item) => {
                const qty = item.type === 'product' ? getBranchStock(state.branchStock, item.id, branchId) : 0;
                const exp = item.type === 'product' ? getExpiryStatus(item.expiryDate) : null;
                return (
                  <div key={item.id} className={`vs-card p-4 space-y-3 ${item.active ? '' : 'opacity-50'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-ink">{getItemName(item, lang)}</p>
                        <p className="text-xs text-soft mt-0.5">{item.category} • <span className="font-mono">{item.sku}</span></p>
                      </div>
                      <p className="text-sm font-extrabold text-vet-800 dark:text-vet-300 tabular-nums whitespace-nowrap">{formatDzd(item.priceDzd, lang)}</p>
                    </div>
                    <div className="flex items-center flex-wrap gap-2">
                      {item.type === 'product' ? (
                        <>
                          <span className={`vs-badge tabular-nums ${qty <= 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : qty <= item.minStock ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'}`}>
                            {qty} {item.unit}
                          </span>
                          {item.batchNumber && <span className="vs-badge bg-subtle text-muted font-mono">Lot: {item.batchNumber}</span>}
                          {item.expiryDate && (
                            <span className={`vs-badge ${exp.status === 'expired' ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : exp.status === 'critical' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-subtle text-muted'}`}>
                              {item.expiryDate}
                            </span>
                          )}
                        </>
                      ) : item.isCommissionable ? (
                        <span className="vs-badge bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {item.defaultCommissionPct}%
                        </span>
                      ) : (
                        <span className="vs-badge bg-subtle text-soft">{t('nonCommissionable')}</span>
                      )}
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-hairline">
                      {item.type === 'product' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRestockItem(item);
                            setRestockForm({
                              branchId: branchId !== 'all' ? branchId : state.branches[0]?.id || '',
                              deltaQty: '10',
                              supplier: item.supplier || '',
                              batchNumber: item.batchNumber || '',
                              expiryDate: item.expiryDate || '',
                              unitCostDzd: String(item.costDzd || ''),
                              note: ''
                            });
                          }}
                          className="vs-btn-secondary flex-1 py-2 text-xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-vet-700 dark:text-vet-400" /> {t('restock')}
                        </button>
                      )}
                      <button type="button" onClick={() => openEdit(item)} className="vs-btn-secondary flex-1 py-2 text-xs">
                        <Edit3 className="w-3.5 h-3.5" /> {t('edit')}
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
                <th className="px-4 py-3 text-start font-semibold">{t('itemName')}</th>
                <th className="px-4 py-3 text-start font-semibold">{t('category')}</th>
                <th className="px-4 py-3 text-end font-semibold">{t('salePrice')}</th>
                {subTab === 'products' ? (
                  <>
                    <th className="px-4 py-3 text-center font-semibold">{t('stockQty')}</th>
                    <th className="px-4 py-3 text-start font-semibold">{t('batchNumber')} / {t('expiryDate')}</th>
                  </>
                ) : (
                  <th className="px-4 py-3 text-center font-semibold">{t('commissionable')}</th>
                )}
                <th className="px-4 py-3 text-end font-semibold">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-soft">{t('noData')}</td>
                </tr>
              )}
              {filteredItems.map((item) => {
                const qty = item.type === 'product' ? getBranchStock(state.branchStock, item.id, branchId) : 0;
                const exp = item.type === 'product' ? getExpiryStatus(item.expiryDate) : null;
                return (
                  <tr key={item.id} className={item.active ? '' : 'opacity-50'}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-ink">{getItemName(item, lang)}</p>
                      <p className="text-[10px] text-soft font-mono">{item.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{item.category}</td>
                    <td className="px-4 py-3 text-end font-bold text-ink tabular-nums whitespace-nowrap">
                      {formatDzd(item.priceDzd, lang)}
                      {item.costDzd > 0 && <span className="block text-[10px] font-normal text-soft">({formatDzd(item.costDzd, lang)})</span>}
                    </td>
                    {subTab === 'products' ? (
                      <>
                        <td className="px-4 py-3 text-center">
                          <span className={`vs-badge tabular-nums ${
                            qty <= 0 ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' : qty <= item.minStock ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                          }`}>
                            {qty} {item.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-mono text-muted">{item.batchNumber || '—'}</p>
                          {item.expiryDate && (
                            <span className={`vs-badge mt-0.5 ${
                              exp.status === 'expired' ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300' :
                              exp.status === 'critical' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300' :
                              'bg-subtle text-muted'
                            }`}>
                              {item.expiryDate}
                            </span>
                          )}
                        </td>
                      </>
                    ) : (
                      <td className="px-4 py-3 text-center">
                        {item.isCommissionable ? (
                          <span className="vs-badge bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {item.defaultCommissionPct}%
                          </span>
                        ) : (
                          <span className="vs-badge bg-subtle text-soft">{t('nonCommissionable')}</span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-1">
                        {item.type === 'product' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRestockItem(item);
                                setRestockForm({
                                  branchId: branchId !== 'all' ? branchId : state.branches[0]?.id || '',
                                  deltaQty: '10',
                                  supplier: item.supplier || '',
                                  batchNumber: item.batchNumber || '',
                                  expiryDate: item.expiryDate || '',
                                  unitCostDzd: String(item.costDzd || ''),
                                  note: ''
                                });
                              }}
                              className="vs-btn-secondary py-1 px-2 text-[11px]"
                              title={t('restock')}
                            >
                              <RefreshCw className="w-3 h-3 text-vet-700 dark:text-vet-400" />
                            </button>
                            {state.branches.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setTransferItem(item);
                                  setTransferForm({
                                    fromBranchId: state.branches[0]?.id || '',
                                    toBranchId: state.branches[1]?.id || '',
                                    qty: '1',
                                    note: ''
                                  });
                                }}
                                className="vs-btn-secondary py-1 px-2 text-[11px]"
                                title={t('transferStock')}
                              >
                                <ArrowLeftRight className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                              </button>
                            )}
                          </>
                        )}
                        <button type="button" onClick={() => openEdit(item)} className="vs-btn-secondary py-1 px-2 text-[11px]">
                          <Edit3 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Catalog Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={form.id ? t('edit') : form.type === 'service' ? t('addService') : t('addProduct')}
        maxWidth="max-w-xl"
        footer={
          <>
            <button type="button" onClick={() => setEditorOpen(false)} className="vs-btn-secondary">{t('cancel')}</button>
            <button type="submit" form="catalog-form" className="vs-btn-primary">{t('save')}</button>
          </>
        }
      >
        <form id="catalog-form" onSubmit={saveItem} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!form.id && (
            <div className="sm:col-span-2">
              <SegmentedToggle
                fullWidth
                value={form.type}
                onChange={(nextType) =>
                  setForm({
                    ...form,
                    type: nextType,
                    category: nextType === 'service' ? 'Consultation' : 'Antibiotiques',
                    unit: nextType === 'service' ? 'acte' : 'boîte',
                    isCommissionable: nextType === 'service'
                  })
                }
                options={[
                  { value: 'product', label: t('products'), icon: Package },
                  { value: 'service', label: t('services'), icon: Stethoscope }
                ]}
              />
            </div>
          )}
          <div>
            <label className="vs-label">{t('nameFr')} *</label>
            <input className="vs-input" value={form.nameFr} onChange={(e) => setForm({ ...form, nameFr: e.target.value })} required />
          </div>
          <div>
            <label className="vs-label">{t('nameAr')}</label>
            <input className="vs-input" dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('nameEn')}</label>
            <input className="vs-input" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('sku')}</label>
            <input className="vs-input font-mono" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="Auto" />
          </div>

          <CategorySelector
            label={t('category')}
            value={form.category}
            onChange={(cat) => setForm({ ...form, category: cat })}
            type={form.type}
            existingCategories={state.catalog.filter((c) => c.type === form.type).map((c) => c.category)}
            lang={lang}
            required
          />

          <UnitSelector
            label={t('unit')}
            value={form.unit}
            onChange={(unit) => setForm({ ...form, unit })}
            type={form.type}
          />

          <div>
            <label className="vs-label">{t('salePrice')} *</label>
            <input type="number" min="0" className="vs-input tabular-nums" value={form.priceDzd} onChange={(e) => setForm({ ...form, priceDzd: e.target.value })} required />
          </div>
          <div>
            <label className="vs-label">{t('costPrice')}</label>
            <input type="number" min="0" className="vs-input tabular-nums" value={form.costDzd} onChange={(e) => setForm({ ...form, costDzd: e.target.value })} />
          </div>

          {form.type === 'product' ? (
            <>
              <div>
                <label className="vs-label">{t('minStock')}</label>
                <input type="number" min="0" className="vs-input tabular-nums" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} />
              </div>
              {!form.id && (
                <div>
                  <label className="vs-label">{t('stockQty')} ({state.branches.find((b) => b.id === form.branchId)?.code || 'MAIN'})</label>
                  <input type="number" min="0" className="vs-input tabular-nums" value={form.initialStock} onChange={(e) => setForm({ ...form, initialStock: e.target.value })} />
                </div>
              )}
              <div>
                <label className="vs-label">{t('batchNumber')}</label>
                <input className="vs-input font-mono" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
              </div>
              <div>
                <label className="vs-label">{t('expiryDate')}</label>
                <input type="date" className="vs-input" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="vs-label">{t('supplier')}</label>
                <input className="vs-input" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
              </div>
            </>
          ) : (
            <div className="sm:col-span-2 space-y-3">
              <ToggleSwitch
                checked={Boolean(form.isCommissionable)}
                onChange={(next) => setForm({ ...form, isCommissionable: next })}
                label={t('commissionable')}
                description={t('defaultCommissionPct')}
              />
              {form.isCommissionable && (
                <div>
                  <label className="vs-label">{t('defaultCommissionPct')}</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    className="vs-input tabular-nums"
                    value={form.defaultCommissionPct}
                    onChange={(e) => setForm({ ...form, defaultCommissionPct: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}
        </form>
      </Modal>

      {/* Restock Modal */}
      <Modal
        open={Boolean(restockItem)}
        onClose={() => setRestockItem(null)}
        title={`${t('restock')} — ${restockItem?.name || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setRestockItem(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                actions.restockProduct({ productId: restockItem.id, ...restockForm });
                notifyToast('✓');
                setRestockItem(null);
              }}
              className="vs-btn-primary"
            >
              {t('confirm')}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="vs-label">{t('branch')}</label>
            <select className="vs-input" value={restockForm.branchId} onChange={(e) => setRestockForm({ ...restockForm, branchId: e.target.value })}>
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="vs-label">{t('quantity')} (+ / -)</label>
            <input type="number" className="vs-input tabular-nums" value={restockForm.deltaQty} onChange={(e) => setRestockForm({ ...restockForm, deltaQty: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('costPrice')}</label>
            <input type="number" className="vs-input tabular-nums" value={restockForm.unitCostDzd} onChange={(e) => setRestockForm({ ...restockForm, unitCostDzd: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('batchNumber')}</label>
            <input className="vs-input font-mono" value={restockForm.batchNumber} onChange={(e) => setRestockForm({ ...restockForm, batchNumber: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('expiryDate')}</label>
            <input type="date" className="vs-input" value={restockForm.expiryDate} onChange={(e) => setRestockForm({ ...restockForm, expiryDate: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="vs-label">{t('supplier')}</label>
            <input className="vs-input" value={restockForm.supplier} onChange={(e) => setRestockForm({ ...restockForm, supplier: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="vs-label">{t('notes')}</label>
            <input className="vs-input" value={restockForm.note} onChange={(e) => setRestockForm({ ...restockForm, note: e.target.value })} />
          </div>
        </div>
      </Modal>

      {/* Transfer Stock Modal */}
      <Modal
        open={Boolean(transferItem)}
        onClose={() => setTransferItem(null)}
        title={`${t('transferStock')} — ${transferItem?.name || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setTransferItem(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                const res = actions.transferStock({ productId: transferItem.id, ...transferForm });
                if (!res.ok) notifyToast(res.error, 'error');
                else {
                  notifyToast('✓');
                  setTransferItem(null);
                }
              }}
              className="vs-btn-primary"
            >
              {t('confirm')}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="vs-label">{t('fromBranch')}</label>
            <select className="vs-input" value={transferForm.fromBranchId} onChange={(e) => setTransferForm({ ...transferForm, fromBranchId: e.target.value })}>
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({transferItem ? getBranchStock(state.branchStock, transferItem.id, b.id) : 0})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="vs-label">{t('toBranch')}</label>
            <select className="vs-input" value={transferForm.toBranchId} onChange={(e) => setTransferForm({ ...transferForm, toBranchId: e.target.value })}>
              {state.branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="vs-label">{t('quantity')}</label>
            <input type="number" min="1" className="vs-input tabular-nums" value={transferForm.qty} onChange={(e) => setTransferForm({ ...transferForm, qty: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
