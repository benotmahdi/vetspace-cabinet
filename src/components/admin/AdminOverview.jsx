import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  AlertTriangle,
  Banknote,
  Calendar,
  Coins,
  PackageX,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { useApp } from '../../data/store.jsx';
import {
  computeVetCommissionSummary,
  formatDzd,
  getBranchStock,
  getDateRangeBounds,
  getExpiryStatus,
  getStockStatus,
  isInDateRange,
  roundMoney
} from '../../utils/logic.js';

const CHART_TEAL = '#0f766e';
const CHART_BLUE = '#2563eb';
const CHART_AMBER = '#d97706';

export function AdminOverview({ branchId, onNavigateTab }) {
  const { state, t, lang } = useApp();
  const [datePreset, setDatePreset] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [vetFilter, setVetFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const bounds = useMemo(
    () => getDateRangeBounds(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd]
  );

  const vets = useMemo(() => state.staff.filter((s) => s.role === 'vet'), [state.staff]);
  const allCategories = useMemo(
    () => Array.from(new Set(state.catalog.map((c) => c.category))),
    [state.catalog]
  );

  const filteredSales = useMemo(() => {
    return state.sales.filter((s) => {
      if (s.status === 'cancelled') return false;
      if (branchId !== 'all' && s.branchId !== branchId) return false;
      if (!isInDateRange(s.createdAt, bounds)) return false;
      if (vetFilter !== 'all' && s.vetId !== vetFilter && !(s.items || []).some((i) => i.vetId === vetFilter)) {
        return false;
      }
      if (categoryFilter !== 'all' && !(s.items || []).some((i) => i.category === categoryFilter)) {
        return false;
      }
      return true;
    });
  }, [state.sales, branchId, bounds, vetFilter, categoryFilter]);

  const metrics = useMemo(() => {
    let revenue = 0;
    let collected = 0;
    let unpaid = 0;
    let margin = 0;
    let clinicRev = 0;
    let pharmacyRev = 0;
    const catMap = {};
    const vetMap = {};
    const dayMap = {};

    for (const s of filteredSales) {
      revenue += roundMoney(s.netTotalDzd);
      collected += roundMoney(s.paidDzd);
      unpaid += roundMoney(s.dueDzd);

      const dayKey = new Date(s.createdAt).toISOString().slice(0, 10);
      dayMap[dayKey] = (dayMap[dayKey] || 0) + roundMoney(s.netTotalDzd);

      for (const it of s.items || []) {
        if (categoryFilter !== 'all' && it.category !== categoryFilter) continue;
        if (vetFilter !== 'all' && it.type === 'service' && (it.vetId || s.vetId) !== vetFilter) continue;
        const lineRev = roundMoney(it.unitPriceDzd * it.qty);
        const lineCost = roundMoney((it.costDzd || 0) * it.qty);
        margin += lineRev - lineCost;

        if (it.type === 'service') {
          clinicRev += lineRev;
          const vId = it.vetId || s.vetId;
          if (vId) {
            const vName = state.staff.find((st) => st.id === vId)?.fullName || vId;
            vetMap[vName] = (vetMap[vName] || 0) + lineRev;
          }
        } else {
          pharmacyRev += lineRev;
        }
        catMap[it.category] = (catMap[it.category] || 0) + lineRev;
      }
    }

    const totalUnpaidLifetime = state.sales
      .filter((s) => s.status !== 'cancelled' && (branchId === 'all' || s.branchId === branchId))
      .reduce((sum, s) => sum + roundMoney(s.dueDzd), 0);

    const totalCommDue = vets.reduce((sum, vet) => {
      const sm = computeVetCommissionSummary({
        vet,
        sales: state.sales,
        encounters: state.encounters,
        payouts: state.commissionPayouts,
        branchId
      });
      return sum + sm.balanceDueDzd;
    }, 0);

    const lowStockItems = [];
    const expiringItems = [];
    const branchesToCheck = branchId === 'all' ? state.branches : state.branches.filter((b) => b.id === branchId);
    for (const item of state.catalog) {
      if (item.type !== 'product' || !item.active) continue;
      for (const br of branchesToCheck) {
        const qty = getBranchStock(state.branchStock, item.id, br.id);
        const st = getStockStatus(qty, item.minStock);
        if (st === 'out' || st === 'low') {
          lowStockItems.push({ item, branch: br, qty, status: st });
        }
      }
      const exp = getExpiryStatus(item.expiryDate);
      if (exp.status === 'expired' || exp.status === 'critical') expiringItems.push({ item, exp });
    }

    const pendingEncCount = state.encounters.filter(
      (e) => e.status === 'pending' && (branchId === 'all' || e.branchId === branchId)
    ).length;

    const trend = Object.entries(dayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({
        date: date.slice(5),
        total
      }));

    const split = [
      { name: t('clinic'), value: clinicRev },
      { name: t('pharmacy'), value: pharmacyRev }
    ].filter((d) => d.value > 0);

    const byVet = Object.entries(vetMap).map(([name, value]) => ({ name: name.replace(/^Dr\.\s*/i, ''), value }));
    const byCat = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    return {
      revenue,
      collected,
      unpaid,
      totalUnpaidLifetime,
      margin,
      totalCommDue,
      lowStockItems,
      expiringItems,
      pendingEncCount,
      trend,
      split,
      byVet,
      byCat
    };
  }, [filteredSales, state, branchId, vets, categoryFilter, vetFilter, t]);

  const kpis = [
    {
      label: t('totalRevenue'),
      value: formatDzd(metrics.revenue, lang),
      sub: `${filteredSales.length} ${t('totalSales').toLowerCase()}`,
      icon: TrendingUp,
      tone: 'text-vet-700 bg-vet-50'
    },
    {
      label: t('collectedCash'),
      value: formatDzd(metrics.collected, lang),
      sub: `${t('grossMargin')}: ${formatDzd(metrics.margin, lang)}`,
      icon: Banknote,
      tone: 'text-emerald-700 bg-emerald-50'
    },
    {
      label: t('unpaidCredits'),
      value: formatDzd(metrics.totalUnpaidLifetime, lang),
      sub: `${t('pendingEncounters')}: ${metrics.pendingEncCount}`,
      icon: Wallet,
      tone: metrics.totalUnpaidLifetime > 0 ? 'text-rose-700 bg-rose-50' : 'text-slate-600 bg-slate-100',
      onClick: () => onNavigateTab('sales')
    },
    {
      label: t('commissionsDue'),
      value: formatDzd(metrics.totalCommDue, lang),
      sub: `${vets.length} ${t('role_vet').toLowerCase()}(s)`,
      icon: Coins,
      tone: 'text-amber-700 bg-amber-50',
      onClick: () => onNavigateTab('commissions')
    }
  ];

  return (
    <div className="space-y-4">
      {/* Filter Bar — horizontal scroll on phones instead of cramped stacked wrapping */}
      <div className="vs-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 overflow-x-auto flex-nowrap scrollbar-hide">
          {[
            { id: 'today', label: t('today') },
            { id: '7d', label: t('days7') },
            { id: '30d', label: t('days30') },
            { id: 'month', label: t('thisMonth') },
            { id: 'all', label: t('allTime') },
            { id: 'custom', label: t('custom') }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDatePreset(p.id)}
              className={`shrink-0 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                datePreset === p.id ? 'bg-white text-vet-800 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {datePreset === 'custom' && (
          <div className="grid grid-cols-2 sm:flex items-center gap-2 text-xs">
            <input type="date" className="vs-input py-2 text-xs" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
            <input type="date" className="vs-input py-2 text-xs" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
          </div>
        )}

        <div className="grid grid-cols-2 sm:flex items-center gap-2 lg:ms-auto">
          <select className="vs-input py-2 text-xs" value={vetFilter} onChange={(e) => setVetFilter(e.target.value)}>
            <option value="all">{t('allVets')}</option>
            {vets.map((v) => (
              <option key={v.id} value={v.id}>{v.fullName}</option>
            ))}
          </select>
          <select className="vs-input py-2 text-xs" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">{t('allCategories')}</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              onClick={kpi.onClick}
              className={`vs-card p-5 ${kpi.onClick ? 'cursor-pointer hover:border-vet-300 transition-colors' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1.5 tabular-nums tracking-tight">{kpi.value}</p>
                  <p className="text-[11px] text-slate-400 mt-1 tabular-nums leading-snug">{kpi.sub}</p>
                </div>
                <div className={`p-2.5 rounded-xl ${kpi.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="vs-card p-5 lg:col-span-2 flex flex-col h-80">
          <h3 className="text-sm font-bold text-slate-900 mb-4">{t('revenueTrend')}</h3>
          <div className="flex-1 min-h-0">
            {metrics.trend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{t('noData')}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="vsArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_TEAL} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={CHART_TEAL} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip
                    formatter={(v) => formatDzd(v, lang)}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e3e9e6', fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="total" stroke={CHART_TEAL} strokeWidth={2.5} fill="url(#vsArea)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="vs-card p-5 flex flex-col h-80">
          <h3 className="text-sm font-bold text-slate-900 mb-4">{t('clinicVsPharmacy')}</h3>
          <div className="flex-1 min-h-0">
            {metrics.split.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{t('noData')}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.split}
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {metrics.split.map((entry, idx) => (
                      <Cell key={entry.name} fill={idx === 0 ? CHART_TEAL : CHART_BLUE} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatDzd(v, lang)}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e3e9e6', fontSize: 12 }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="vs-card p-5 flex flex-col h-72">
          <h3 className="text-sm font-bold text-slate-900 mb-4">{t('revenueByVet')}</h3>
          <div className="flex-1 min-h-0">
            {metrics.byVet.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{t('noData')}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byVet} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip formatter={(v) => formatDzd(v, lang)} contentStyle={{ borderRadius: 12, border: '1px solid #e3e9e6', fontSize: 12 }} />
                  <Bar dataKey="value" fill={CHART_AMBER} radius={[6, 6, 0, 0]} maxBarSize={52} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="vs-card p-5 flex flex-col h-72">
          <h3 className="text-sm font-bold text-slate-900 mb-4">{t('topCategories')}</h3>
          <div className="flex-1 min-h-0">
            {metrics.byCat.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{t('noData')}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byCat} layout="vertical" margin={{ top: 4, right: 18, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} width={96} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatDzd(v, lang)} contentStyle={{ borderRadius: 12, border: '1px solid #e3e9e6', fontSize: 12 }} />
                  <Bar dataKey="value" fill={CHART_TEAL} radius={[0, 6, 6, 0]} maxBarSize={24} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Quick Alerts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="vs-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PackageX className="w-4 h-4 text-rose-600" /> {t('stockAlerts')} ({metrics.lowStockItems.length})
            </h3>
            <button type="button" onClick={() => onNavigateTab('catalog')} className="text-xs font-semibold text-vet-700 hover:underline">
              {t('tab_catalog')} →
            </button>
          </div>
          {metrics.lowStockItems.length === 0 ? (
            <p className="text-xs text-slate-400">{t('noData')}</p>
          ) : (
            <div className="divide-y divide-hairline">
              {metrics.lowStockItems.slice(0, 6).map(({ item, branch, qty, status }) => (
                <div key={`${item.id}-${branch.id}`} className="py-2 flex items-center justify-between text-xs gap-2">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800">{item.name}</span>
                    {branchId === 'all' && (
                      <span className="ms-1.5 text-[10px] font-mono text-slate-400">{branch.code}</span>
                    )}
                  </div>
                  <span className={`vs-badge tabular-nums shrink-0 ${status === 'out' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                    {qty} / {item.minStock} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="vs-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" /> {t('expiryAlerts')} ({metrics.expiringItems.length})
            </h3>
            <button type="button" onClick={() => onNavigateTab('catalog')} className="text-xs font-semibold text-vet-700 hover:underline">
              {t('tab_catalog')} →
            </button>
          </div>
          {metrics.expiringItems.length === 0 ? (
            <p className="text-xs text-slate-400">{t('noData')}</p>
          ) : (
            <div className="divide-y divide-hairline">
              {metrics.expiringItems.slice(0, 6).map(({ item, exp }) => (
                <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800">{item.name}</span>
                    {item.batchNumber && <span className="text-slate-400 ms-2 font-mono">{item.batchNumber}</span>}
                  </div>
                  <span className={`vs-badge tabular-nums ${exp.status === 'expired' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                    {exp.status === 'expired' ? t('expired') : `${exp.daysLeft} ${t('daysLeft')}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
