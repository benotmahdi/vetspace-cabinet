import React, { useMemo, useState } from 'react';
import { Banknote, Download, Plus, Trash2 } from 'lucide-react';
import { Modal } from '../shared/Modal.jsx';
import { SelectField, SERVICE_CATEGORY_PRESETS } from '../shared/Selectors.jsx';
import { useApp } from '../../data/store.jsx';
import {
  computeVetCommissionSummary,
  downloadCsv,
  formatDateTime,
  formatDzd,
  getDateRangeBounds,
  getItemName
} from '../../utils/logic.js';

export function AdminCommissions({ branchId }) {
  const { state, t, lang, actions, notifyToast } = useApp();
  const [period, setPeriod] = useState('month');
  const [ruleModal, setRuleModal] = useState(false);
  const [ruleForm, setRuleForm] = useState({ vetId: '', category: '', serviceId: '', percentage: 25, note: '' });
  const [payoutVet, setPayoutVet] = useState(null);
  const [payoutForm, setPayoutForm] = useState({ amountDzd: '', periodLabel: '', method: 'cash', note: '' });

  const bounds = useMemo(() => getDateRangeBounds(period), [period]);
  const vets = useMemo(() => state.staff.filter((s) => s.role === 'vet'), [state.staff]);
  const services = useMemo(() => state.catalog.filter((c) => c.type === 'service'), [state.catalog]);
  const categories = useMemo(
    () => Array.from(new Set([...services.map((s) => s.category), ...SERVICE_CATEGORY_PRESETS])),
    [services]
  );

  const summaries = useMemo(() => {
    return vets.map((vet) =>
      computeVetCommissionSummary({
        vet,
        sales: state.sales,
        encounters: state.encounters,
        payouts: state.commissionPayouts,
        bounds,
        branchId
      })
    );
  }, [vets, state.sales, state.encounters, state.commissionPayouts, bounds, branchId]);

  const exportCommissions = () => {
    const headers = ['Vet', 'Encounters', 'Gross Services DZD', 'Commissionable Base DZD', 'Period Earned DZD', 'Lifetime Paid DZD', 'Balance Due DZD'];
    const rows = summaries.map((s) => [
      s.vet.fullName,
      s.encountersCount,
      s.grossServicesDzd,
      s.commissionableServicesDzd,
      s.earnedCommissionDzd,
      s.lifetimePaidDzd,
      s.balanceDueDzd
    ]);
    downloadCsv(`vetspace-commissions-${period}.csv`, headers, rows);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {['today', '7d', 'month', 'all'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                period === p ? 'bg-vet-700 text-white border-vet-700' : 'bg-surface text-muted border-hairline'
              }`}
            >
              {p === 'today' ? t('today') : p === '7d' ? t('days7') : p === 'month' ? t('thisMonth') : t('allTime')}
            </button>
          ))}
        </div>
        <button type="button" onClick={exportCommissions} className="vs-btn-secondary py-2 px-3 text-xs">
          <Download className="w-3.5 h-3.5" /> {t('exportCsv')}
        </button>
      </div>

      {/* Mobile Vet Commission Cards */}
      <div className="md:hidden space-y-3">
        {summaries.length === 0 ? (
          <div className="vs-card p-8 text-center text-xs text-soft">{t('noData')}</div>
        ) : (
          summaries.map((s) => (
            <div key={s.vet.id} className="vs-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-ink">{s.vet.fullName}</p>
                  <p className="text-xs text-soft">@{s.vet.username} • {s.vet.defaultCommissionPct}%</p>
                </div>
                <span className="text-base font-extrabold text-vet-900 dark:text-vet-200 tabular-nums">{formatDzd(s.balanceDueDzd, lang)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs bg-subtle rounded-xl p-3">
                <div>
                  <p className="text-soft">{t('earned')}</p>
                  <p className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">{formatDzd(s.earnedCommissionDzd, lang)}</p>
                </div>
                <div>
                  <p className="text-soft">{t('paidOut')}</p>
                  <p className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatDzd(s.lifetimePaidDzd, lang)}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={s.balanceDueDzd <= 0}
                onClick={() => {
                  setPayoutVet(s);
                  setPayoutForm({
                    amountDzd: String(s.balanceDueDzd),
                    periodLabel: new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'en' ? 'en-GB' : 'fr-FR', { month: 'short', year: 'numeric' }),
                    method: 'cash',
                    note: ''
                  });
                }}
                className="vs-btn-primary w-full py-2.5 text-xs"
              >
                <Banknote className="w-4 h-4" /> {t('recordPayout')}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Desktop Vet Commission Balances Table */}
      <div className="hidden md:block vs-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-subtle border-b border-hairline text-soft">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">{t('role_vet')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('grossServices')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('commissionableBase')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('earned')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('paidOut')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('dueToPay')}</th>
              <th className="px-4 py-3 text-end font-semibold">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {summaries.map((s) => (
              <tr key={s.vet.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-ink">{s.vet.fullName}</p>
                  <p className="text-[10px] text-soft">
                    @{s.vet.username} • Défaut: {s.vet.defaultCommissionPct}%
                  </p>
                </td>
                <td className="px-4 py-3 text-end tabular-nums">{formatDzd(s.grossServicesDzd, lang)}</td>
                <td className="px-4 py-3 text-end tabular-nums text-muted">{formatDzd(s.commissionableServicesDzd, lang)}</td>
                <td className="px-4 py-3 text-end tabular-nums font-bold text-amber-700 dark:text-amber-300">{formatDzd(s.earnedCommissionDzd, lang)}</td>
                <td className="px-4 py-3 text-end tabular-nums text-emerald-700 dark:text-emerald-300">{formatDzd(s.lifetimePaidDzd, lang)}</td>
                <td className="px-4 py-3 text-end tabular-nums font-extrabold text-vet-900 dark:text-vet-200">
                  {formatDzd(s.balanceDueDzd, lang)}
                  {s.pendingCommissionDzd > 0 && (
                    <span className="block text-[10px] font-medium text-amber-600 dark:text-amber-400">
                      +{formatDzd(s.pendingCommissionDzd, lang)} ({t('status_pending')})
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-end">
                  <button
                    type="button"
                    disabled={s.balanceDueDzd <= 0}
                    onClick={() => {
                      setPayoutVet(s);
                      setPayoutForm({
                        amountDzd: String(s.balanceDueDzd),
                        periodLabel: new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'en' ? 'en-GB' : 'fr-FR', { month: 'short', year: 'numeric' }),
                        method: 'cash',
                        note: ''
                      });
                    }}
                    className="vs-btn-primary py-1.5 px-3 text-xs"
                  >
                    <Banknote className="w-3.5 h-3.5" /> {t('recordPayout')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Commission Rules (Admin Only) */}
      <div className="vs-card p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ink">{t('commissionRules')}</h3>
            <p className="text-[11px] text-soft mt-0.5">{t('ruleHint')}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRuleForm({ vetId: '', category: '', serviceId: '', percentage: 25, note: '' });
              setRuleModal(true);
            }}
            className="vs-btn-primary py-2 px-3 text-xs shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> {t('addRule')}
          </button>
        </div>

        <div className="divide-y divide-hairline">
          {state.commissionRules.length === 0 ? (
            <p className="text-xs text-soft py-4 text-center">{t('noData')}</p>
          ) : (
            state.commissionRules.map((r) => {
              const vet = r.vetId ? state.staff.find((s) => s.id === r.vetId) : null;
              const srv = r.serviceId ? state.catalog.find((c) => c.id === r.serviceId) : null;
              return (
                <div key={r.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-ink">
                      {vet ? vet.fullName : t('allVets')} • {srv ? getItemName(srv, lang) : r.category || t('allCategories')}
                    </p>
                    {r.note && <p className="text-soft">{r.note}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="vs-badge bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 font-bold text-xs tabular-nums">
                      {r.percentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => actions.deleteCommissionRule(r.id)}
                      className="p-1.5 rounded-lg text-soft hover:text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:bg-rose-950/50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Payout History */}
      <div className="vs-card p-5">
        <h3 className="text-sm font-bold text-ink mb-3">{t('payoutHistory')}</h3>
        <div className="divide-y divide-hairline">
          {state.commissionPayouts.length === 0 ? (
            <p className="text-xs text-soft py-4 text-center">{t('noData')}</p>
          ) : (
            state.commissionPayouts.map((p) => {
              const vet = state.staff.find((s) => s.id === p.vetId);
              return (
                <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-ink">{vet?.fullName || p.vetId} • {p.periodLabel || t(`method_${p.method}`)}</p>
                    <p className="text-soft">{formatDateTime(p.createdAt, lang)} {p.note ? `• ${p.note}` : ''}</p>
                  </div>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">{formatDzd(p.amountDzd, lang)}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Rule Modal */}
      <Modal
        open={ruleModal}
        onClose={() => setRuleModal(false)}
        title={t('addRule')}
        footer={
          <>
            <button type="button" onClick={() => setRuleModal(false)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                actions.upsertCommissionRule({
                  vetId: ruleForm.vetId || null,
                  category: ruleForm.category || null,
                  serviceId: ruleForm.serviceId || null,
                  percentage: Number(ruleForm.percentage),
                  note: ruleForm.note
                });
                notifyToast('✓');
                setRuleModal(false);
              }}
              className="vs-btn-primary"
            >
              {t('save')}
            </button>
          </>
        }
      >
        <div className="space-y-3.5">
          <SelectField
            label={t('role_vet')}
            value={ruleForm.vetId}
            onChange={(val) => setRuleForm({ ...ruleForm, vetId: val })}
            placeholder={t('allVets')}
            options={vets.map((v) => ({ value: v.id, label: v.fullName }))}
          />
          <SelectField
            label={t('category')}
            value={ruleForm.category}
            onChange={(val) => setRuleForm({ ...ruleForm, category: val })}
            placeholder={t('allCategories')}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
          <SelectField
            label={t('services')}
            value={ruleForm.serviceId}
            onChange={(val) => setRuleForm({ ...ruleForm, serviceId: val })}
            placeholder={t('allServices')}
            options={services.map((s) => ({ value: s.id, label: getItemName(s, lang) }))}
          />
          <div>
            <label className="vs-label">{t('percentage')}</label>
            <input type="number" min="0" max="100" step="0.5" className="vs-input tabular-nums" value={ruleForm.percentage} onChange={(e) => setRuleForm({ ...ruleForm, percentage: e.target.value })} />
          </div>
          <div>
            <label className="vs-label">{t('notes')}</label>
            <input className="vs-input" value={ruleForm.note} onChange={(e) => setRuleForm({ ...ruleForm, note: e.target.value })} />
          </div>
        </div>
      </Modal>

      {/* Record Payout Modal */}
      <Modal
        open={Boolean(payoutVet)}
        onClose={() => setPayoutVet(null)}
        title={`${t('recordPayout')} — ${payoutVet?.vet?.fullName || ''}`}
        footer={
          <>
            <button type="button" onClick={() => setPayoutVet(null)} className="vs-btn-secondary">{t('cancel')}</button>
            <button
              type="button"
              onClick={() => {
                actions.recordCommissionPayout({
                  vetId: payoutVet.vet.id,
                  branchId: payoutVet.vet.branchId,
                  amountDzd: Number(payoutForm.amountDzd),
                  periodLabel: payoutForm.periodLabel,
                  method: payoutForm.method,
                  note: payoutForm.note
                });
                notifyToast(t('payoutRecorded'));
                setPayoutVet(null);
              }}
              className="vs-btn-primary"
            >
              {t('confirm')}
            </button>
          </>
        }
      >
        {payoutVet && (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              {t('dueToPay')}: <strong className="text-vet-800 dark:text-vet-300 tabular-nums">{formatDzd(payoutVet.balanceDueDzd, lang)}</strong>
            </p>
            <div>
              <label className="vs-label">{t('salePrice').replace(/.*?\(/, 'DZD (')}</label>
              <input type="number" min="1" className="vs-input tabular-nums" value={payoutForm.amountDzd} onChange={(e) => setPayoutForm({ ...payoutForm, amountDzd: e.target.value })} />
            </div>
            <div>
              <label className="vs-label">{t('periodLabel')}</label>
              <input className="vs-input" value={payoutForm.periodLabel} onChange={(e) => setPayoutForm({ ...payoutForm, periodLabel: e.target.value })} />
            </div>
            <div>
              <label className="vs-label">{t('paymentMethod')}</label>
              <select className="vs-input" value={payoutForm.method} onChange={(e) => setPayoutForm({ ...payoutForm, method: e.target.value })}>
                <option value="cash">{t('method_cash')}</option>
                <option value="transfer">{t('method_transfer')}</option>
              </select>
            </div>
            <div>
              <label className="vs-label">{t('notes')}</label>
              <input className="vs-input" value={payoutForm.note} onChange={(e) => setPayoutForm({ ...payoutForm, note: e.target.value })} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
