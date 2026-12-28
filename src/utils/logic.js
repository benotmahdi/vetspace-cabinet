/**
 * Pure domain & calculation helpers for Vet Space.
 * Tested directly via `node --test tests/business-logic.test.js`.
 */

export const CURRENCY_CODE = 'DZD';

export function roundMoney(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n);
}

export function formatDzd(amount, lang = 'fr') {
  const n = roundMoney(amount);
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  })
    .format(n)
    .replace(/[\u202f\u00a0]/g, ' ');
  return lang === 'ar' ? `${formatted} دج` : `${formatted} DZD`;
}

export function formatNumber(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
    .format(n)
    .replace(/[\u202f\u00a0]/g, ' ');
}

export function formatDateTime(iso, lang = 'fr') {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'en' ? 'en-GB' : 'fr-FR';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export function formatDate(iso, lang = 'fr') {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'en' ? 'en-GB' : 'fr-FR';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d);
}

export function toDateInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function makeCode(prefix = 'TX') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

export function makeId(prefix = 'id') {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Determine product expiry status relative to `now` (Date or ISO string).
 * Returns: 'none' | 'expired' | 'critical' (<=30d) | 'warning' (<=90d) | 'ok'
 */
export function getExpiryStatus(expiryDate, now = new Date()) {
  if (!expiryDate) return { status: 'none', daysLeft: null };
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) return { status: 'none', daysLeft: null };
  const ref = now instanceof Date ? now : new Date(now);
  const startRef = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate()).getTime();
  const startExp = new Date(exp.getFullYear(), exp.getMonth(), exp.getDate()).getTime();
  const daysLeft = Math.round((startExp - startRef) / (24 * 60 * 60 * 1000));
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= 30) return { status: 'critical', daysLeft };
  if (daysLeft <= 90) return { status: 'warning', daysLeft };
  return { status: 'ok', daysLeft };
}

/**
 * Stock level classification for a branch.
 * Returns: 'out' | 'low' | 'ok'
 */
export function getStockStatus(qty, minStock = 5) {
  const q = Number(qty) || 0;
  const min = Math.max(0, Number(minStock) || 0);
  if (q <= 0) return 'out';
  if (q <= min) return 'low';
  return 'ok';
}

/**
 * Resolve commission percentage for a vet performing a catalog item.
 * Only services with `isCommissionable === true` earn commission.
 * Precedence (most specific wins):
 *   1. Rule matching vetId + serviceId
 *   2. Rule matching vetId + category (no serviceId)
 *   3. Rule matching vetId only (no category, no serviceId)
 *   4. Rule matching serviceId only (no vetId)
 *   5. Rule matching category only (no vetId, no serviceId)
 *   6. Vet's defaultCommissionPct (if > 0)
 *   7. Item's defaultCommissionPct (if > 0)
 *   8. 0%
 */
export function resolveCommissionPct({ vet, item, rules = [] }) {
  if (!item || item.type !== 'service' || !item.isCommissionable) {
    return 0;
  }
  const activeRules = (rules || []).filter((r) => r && r.active !== false);
  const vetId = vet?.id || null;
  const serviceId = item.id || null;
  const category = item.category || null;

  const findRule = (fn) => activeRules.find(fn);

  const r1 = vetId && serviceId ? findRule((r) => r.vetId === vetId && r.serviceId === serviceId) : null;
  if (r1) return clampPct(r1.percentage);

  const r2 = vetId && category ? findRule((r) => r.vetId === vetId && !r.serviceId && r.category === category) : null;
  if (r2) return clampPct(r2.percentage);

  const r3 = vetId ? findRule((r) => r.vetId === vetId && !r.serviceId && !r.category) : null;
  if (r3) return clampPct(r3.percentage);

  const r4 = serviceId ? findRule((r) => !r.vetId && r.serviceId === serviceId) : null;
  if (r4) return clampPct(r4.percentage);

  const r5 = category ? findRule((r) => !r.vetId && !r.serviceId && r.category === category) : null;
  if (r5) return clampPct(r5.percentage);

  if (Number(vet?.defaultCommissionPct) > 0) return clampPct(vet.defaultCommissionPct);
  if (Number(item?.defaultCommissionPct) > 0) return clampPct(item.defaultCommissionPct);

  return 0;
}

export function clampPct(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  if (n > 100) return 100;
  return Math.round(n * 100) / 100;
}

export function computeLineCommission({ unitPrice, qty, pct }) {
  const gross = roundMoney(Number(unitPrice || 0) * Math.max(0, Number(qty || 0)));
  return Math.round((gross * clampPct(pct)) / 100);
}

/**
 * Compute invoice totals, paid amount, due debt, and payment status.
 */
export function computeSaleTotals({ items = [], discountDzd = 0, paidDzd = null, paymentMethod = 'cash' }) {
  const subtotalDzd = items.reduce(
    (sum, item) => sum + roundMoney(Number(item.unitPriceDzd || item.priceDzd || 0) * Math.max(0, Number(item.qty || 0))),
    0
  );
  const safeDiscount = Math.min(subtotalDzd, Math.max(0, roundMoney(discountDzd)));
  const netTotalDzd = Math.max(0, subtotalDzd - safeDiscount);

  let effectivePaid;
  if (paidDzd === null || paidDzd === undefined || paidDzd === '') {
    effectivePaid = paymentMethod === 'credit' ? 0 : netTotalDzd;
  } else {
    effectivePaid = Math.max(0, roundMoney(paidDzd));
  }

  const appliedPaidDzd = Math.min(netTotalDzd, effectivePaid);
  const changeDzd = Math.max(0, effectivePaid - netTotalDzd);
  const dueDzd = Math.max(0, netTotalDzd - appliedPaidDzd);

  let paymentStatus = 'paid';
  if (dueDzd >= netTotalDzd && netTotalDzd > 0) paymentStatus = 'unpaid';
  else if (dueDzd > 0) paymentStatus = 'partial';

  return {
    subtotalDzd,
    discountDzd: safeDiscount,
    netTotalDzd,
    paidDzd: appliedPaidDzd,
    tenderedDzd: effectivePaid,
    changeDzd,
    dueDzd,
    paymentStatus
  };
}

/**
 * Apply a subsequent debt payment safely against an existing sale.
 */
export function applyDebtPayment(sale, amountDzd) {
  const pay = Math.max(0, roundMoney(amountDzd));
  const netTotal = roundMoney(sale.netTotalDzd);
  const alreadyPaid = roundMoney(sale.paidDzd);
  const currentDue = Math.max(0, netTotal - alreadyPaid);
  const applied = Math.min(currentDue, pay);
  const newPaid = alreadyPaid + applied;
  const newDue = Math.max(0, netTotal - newPaid);
  let paymentStatus = 'paid';
  if (newDue >= netTotal && netTotal > 0) paymentStatus = 'unpaid';
  else if (newDue > 0) paymentStatus = 'partial';
  return {
    appliedDzd: applied,
    paidDzd: newPaid,
    dueDzd: newDue,
    paymentStatus
  };
}

/**
 * Date range filter bounds (inclusive start/end ms).
 */
export function getDateRangeBounds(preset, customStart = '', customEnd = '', now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const endOfToday = new Date(y, m, d, 23, 59, 59, 999).getTime();

  switch (preset) {
    case 'today':
      return { start: new Date(y, m, d, 0, 0, 0, 0).getTime(), end: endOfToday };
    case '7d':
      return { start: new Date(y, m, d - 6, 0, 0, 0, 0).getTime(), end: endOfToday };
    case '30d':
      return { start: new Date(y, m, d - 29, 0, 0, 0, 0).getTime(), end: endOfToday };
    case 'month':
      return { start: new Date(y, m, 1, 0, 0, 0, 0).getTime(), end: endOfToday };
    case 'custom': {
      const s = customStart ? new Date(`${customStart}T00:00:00`).getTime() : 0;
      const e = customEnd ? new Date(`${customEnd}T23:59:59.999`).getTime() : Number.MAX_SAFE_INTEGER;
      return { start: Number.isNaN(s) ? 0 : s, end: Number.isNaN(e) ? Number.MAX_SAFE_INTEGER : e };
    }
    case 'all':
    default:
      return { start: 0, end: Number.MAX_SAFE_INTEGER };
  }
}

export function isInDateRange(iso, bounds) {
  if (!bounds) return true;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  return ts >= bounds.start && ts <= bounds.end;
}

/**
 * Compute localized catalog item display name.
 */
export function getItemName(item, lang = 'fr') {
  if (!item) return '';
  if (lang === 'ar' && item.nameAr) return item.nameAr;
  if (lang === 'en' && item.nameEn) return item.nameEn;
  if (lang === 'fr' && item.nameFr) return item.nameFr;
  return item.name || item.nameFr || item.nameEn || item.nameAr || '';
}

/**
 * Compute vet commission summary across sales + payouts (only completed/non-void sales).
 * Pending encounters (not yet checked out) are tracked separately as pendingCommissionDzd.
 */
export function computeVetCommissionSummary({ vet, sales = [], encounters = [], payouts = [], bounds = null, branchId = 'all' }) {
  let grossServicesDzd = 0;
  let commissionableServicesDzd = 0;
  let earnedCommissionDzd = 0;
  let encountersCount = 0;

  for (const sale of sales) {
    if (sale.status === 'cancelled') continue;
    if (branchId !== 'all' && sale.branchId !== branchId) continue;
    if (bounds && !isInDateRange(sale.createdAt, bounds)) continue;
    let matchedVet = sale.vetId === vet.id;
    let saleHasVetLine = false;
    for (const line of sale.items || []) {
      const lineVetId = line.vetId || sale.vetId;
      if (lineVetId !== vet.id) continue;
      if (line.type === 'service') {
        matchedVet = true;
        saleHasVetLine = true;
        const lineGross = roundMoney(Number(line.unitPriceDzd || 0) * Number(line.qty || 1));
        grossServicesDzd += lineGross;
        if (line.isCommissionable) {
          commissionableServicesDzd += lineGross;
          earnedCommissionDzd += roundMoney(line.commissionDzd || 0);
        }
      }
    }
    if (matchedVet && saleHasVetLine) encountersCount += 1;
  }

  let pendingCommissionDzd = 0;
  let pendingEncountersCount = 0;
  for (const enc of encounters) {
    if (enc.status !== 'pending' || enc.vetId !== vet.id) continue;
    if (branchId !== 'all' && enc.branchId !== branchId) continue;
    pendingEncountersCount += 1;
    pendingCommissionDzd += roundMoney(enc.totalCommissionDzd || 0);
  }

  let paidCommissionDzd = 0;
  for (const p of payouts) {
    if (p.vetId !== vet.id) continue;
    if (branchId !== 'all' && p.branchId && p.branchId !== branchId) continue;
    if (bounds && !isInDateRange(p.createdAt, bounds)) continue;
    paidCommissionDzd += roundMoney(p.amountDzd || 0);
  }

  // Total lifetime due (all-time earned minus all-time paid) for accurate settlement
  let lifetimeEarned = 0;
  for (const sale of sales) {
    if (sale.status === 'cancelled') continue;
    for (const line of sale.items || []) {
      const lineVetId = line.vetId || sale.vetId;
      if (lineVetId === vet.id && line.type === 'service' && line.isCommissionable) {
        lifetimeEarned += roundMoney(line.commissionDzd || 0);
      }
    }
  }
  const lifetimePaid = payouts
    .filter((p) => p.vetId === vet.id)
    .reduce((sum, p) => sum + roundMoney(p.amountDzd || 0), 0);

  return {
    vet,
    encountersCount,
    grossServicesDzd,
    commissionableServicesDzd,
    earnedCommissionDzd,
    paidCommissionDzd,
    periodDueDzd: Math.max(0, earnedCommissionDzd - paidCommissionDzd),
    lifetimeEarnedDzd: lifetimeEarned,
    lifetimePaidDzd: lifetimePaid,
    balanceDueDzd: Math.max(0, lifetimeEarned - lifetimePaid),
    pendingCommissionDzd,
    pendingEncountersCount
  };
}

/**
 * Formula-safe CSV export with UTF-8 BOM for Arabic/French Excel compatibility.
 */
function sanitizeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildCsvContent(headers, rows) {
  const headerLine = headers.map(sanitizeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

export function downloadCsv(filename, headers, rows) {
  const content = buildCsvContent(headers, rows);
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Compute stock quantity for a product in a specific branch (or total across all branches).
 */
export function getBranchStock(branchStock, productId, branchId = 'all') {
  if (!branchStock) return 0;
  if (branchId === 'all') {
    return Object.entries(branchStock)
      .filter(([key]) => key.endsWith(`::${productId}`))
      .reduce((sum, [, qty]) => sum + Math.max(0, Number(qty) || 0), 0);
  }
  return Math.max(0, Number(branchStock[`${branchId}::${productId}`]) || 0);
}

export function stockKey(branchId, productId) {
  return `${branchId}::${productId}`;
}

/**
 * SHA-256 hex digest using Web Crypto (browser & Node 18+).
 */
export async function hashPassword(plain, salt = 'vetspace-local-v1') {
  const data = new TextEncoder().encode(`${salt}:${plain}`);
  const buf = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
