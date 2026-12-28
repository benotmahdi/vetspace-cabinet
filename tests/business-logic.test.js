import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDebtPayment,
  buildCsvContent,
  computeLineCommission,
  computeSaleTotals,
  computeVetCommissionSummary,
  formatDzd,
  getBranchStock,
  getExpiryStatus,
  getStockStatus,
  resolveCommissionPct,
  stockKey
} from '../src/utils/logic.js';

test('formatDzd formats FR/EN and Arabic currency cleanly', () => {
  assert.equal(formatDzd(2500, 'fr'), '2 500 DZD');
  assert.equal(formatDzd(12000, 'en'), '12 000 DZD');
  assert.equal(formatDzd(1500, 'ar'), '1 500 دج');
});

test('resolveCommissionPct enforces exact precedence & ignores non-commissionable items', () => {
  const vet = { id: 'v1', defaultCommissionPct: 15 };
  const rules = [
    { vetId: null, serviceId: null, category: 'Surgery', percentage: 20, active: true },
    { vetId: null, serviceId: 's1', category: 'Surgery', percentage: 22, active: true },
    { vetId: 'v1', serviceId: null, category: null, percentage: 18, active: true },
    { vetId: 'v1', serviceId: null, category: 'Surgery', percentage: 28, active: true },
    { vetId: 'v1', serviceId: 's1', category: 'Surgery', percentage: 35, active: true }
  ];

  // Product never earns commission
  assert.equal(resolveCommissionPct({ vet, item: { id: 'p1', type: 'product', isCommissionable: true }, rules }), 0);
  // Non-commissionable service never earns commission
  assert.equal(resolveCommissionPct({ vet, item: { id: 's1', type: 'service', category: 'Surgery', isCommissionable: false }, rules }), 0);
  // Vet + Service beats everything
  assert.equal(resolveCommissionPct({ vet, item: { id: 's1', type: 'service', category: 'Surgery', isCommissionable: true }, rules }), 35);
  // Vet + Category beats Vet-only
  assert.equal(resolveCommissionPct({ vet, item: { id: 's2', type: 'service', category: 'Surgery', isCommissionable: true }, rules }), 28);
  // Vet-only beats Service-only
  assert.equal(resolveCommissionPct({ vet, item: { id: 's3', type: 'service', category: 'Other', isCommissionable: true }, rules }), 18);
  // Fallback to item default when no rules or vet default match
  assert.equal(
    resolveCommissionPct({ vet: { id: 'v2', defaultCommissionPct: 0 }, item: { id: 's9', type: 'service', category: 'Other', isCommissionable: true, defaultCommissionPct: 12 }, rules: [] }),
    12
  );
  // Line commission rounding
  assert.equal(computeLineCommission({ unitPrice: 12000, qty: 1, pct: 35 }), 4200);
});

test('computeSaleTotals & applyDebtPayment handle cash, change, credit, and partial payments', () => {
  const items = [
    { unitPriceDzd: 1500, qty: 2 },
    { unitPriceDzd: 1200, qty: 1 }
  ];
  const cashExact = computeSaleTotals({ items, discountDzd: 200, paymentMethod: 'cash' });
  assert.equal(cashExact.subtotalDzd, 4200);
  assert.equal(cashExact.netTotalDzd, 4000);
  assert.equal(cashExact.paidDzd, 4000);
  assert.equal(cashExact.dueDzd, 0);
  assert.equal(cashExact.paymentStatus, 'paid');

  const overpaid = computeSaleTotals({ items, discountDzd: 200, paidDzd: 5000, paymentMethod: 'cash' });
  assert.equal(overpaid.paidDzd, 4000);
  assert.equal(overpaid.changeDzd, 1000);

  const partial = computeSaleTotals({ items, discountDzd: 200, paidDzd: 1500, paymentMethod: 'credit' });
  assert.equal(partial.dueDzd, 2500);
  assert.equal(partial.paymentStatus, 'partial');

  const settled = applyDebtPayment(partial, 2500);
  assert.equal(settled.dueDzd, 0);
  assert.equal(settled.paymentStatus, 'paid');
});

test('getExpiryStatus and getStockStatus classify thresholds accurately', () => {
  const ref = new Date('2026-12-27T12:00:00Z');
  assert.equal(getExpiryStatus('2026-12-20', ref).status, 'expired');
  assert.equal(getExpiryStatus('2027-01-10', ref).status, 'critical');
  assert.equal(getExpiryStatus('2027-02-20', ref).status, 'warning');
  assert.equal(getExpiryStatus('2027-08-01', ref).status, 'ok');
  assert.equal(getStockStatus(0, 5), 'out');
  assert.equal(getStockStatus(4, 5), 'low');
  assert.equal(getStockStatus(10, 5), 'ok');
});

test('getBranchStock sums across branches or scopes to one branch', () => {
  const bs = { [stockKey('b1', 'p1')]: 10, [stockKey('b2', 'p1')]: 4 };
  assert.equal(getBranchStock(bs, 'p1', 'b1'), 10);
  assert.equal(getBranchStock(bs, 'p1', 'b2'), 4);
  assert.equal(getBranchStock(bs, 'p1', 'all'), 14);
});

test('computeVetCommissionSummary separates paid sales from pending encounters', () => {
  const vet = { id: 'v1', fullName: 'Dr. Test' };
  const sales = [
    {
      status: 'completed',
      branchId: 'b1',
      vetId: 'v1',
      createdAt: '2026-12-20T10:00:00Z',
      items: [
        { type: 'service', vetId: 'v1', unitPriceDzd: 10000, qty: 1, isCommissionable: true, commissionDzd: 3000 },
        { type: 'service', vetId: 'v1', unitPriceDzd: 600, qty: 1, isCommissionable: false, commissionDzd: 0 }
      ]
    }
  ];
  const encounters = [{ status: 'pending', branchId: 'b1', vetId: 'v1', totalCommissionDzd: 500 }];
  const payouts = [{ vetId: 'v1', branchId: 'b1', amountDzd: 1000, createdAt: '2026-12-21T10:00:00Z' }];
  const res = computeVetCommissionSummary({ vet, sales, encounters, payouts });
  assert.equal(res.grossServicesDzd, 10600);
  assert.equal(res.commissionableServicesDzd, 10000);
  assert.equal(res.earnedCommissionDzd, 3000);
  assert.equal(res.lifetimePaidDzd, 1000);
  assert.equal(res.balanceDueDzd, 2000);
  assert.equal(res.pendingCommissionDzd, 500);
});

test('buildCsvContent emits UTF-8 BOM and neutralizes CSV formula injection', () => {
  const csv = buildCsvContent(['Name', 'Note'], [['=SUM(A1)', 'Café']]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\'=SUM(A1)"'));
});

test('end-to-end smoke: clean empty start -> catalog -> rule -> encounter -> partial credit checkout -> debt collection -> payout', () => {
  const vet = { id: 'vet_real', fullName: 'Dr. Real', defaultCommissionPct: 20 };
  const rules = [{ vetId: 'vet_real', serviceId: null, category: 'Consultation', percentage: 40, active: true }];
  const service = { id: 'srv_1', type: 'service', category: 'Consultation', priceDzd: 1500, isCommissionable: true };
  const med = { id: 'prd_1', type: 'product', category: 'Antibiotiques', priceDzd: 2000, costDzd: 1000, minStock: 3 };
  const branchStock = { [stockKey('br_1', 'prd_1')]: 10 };

  // Vet submits encounter (1 service + 1 medicine)
  const pct = resolveCommissionPct({ vet, item: service, rules });
  assert.equal(pct, 40);
  const encComm = computeLineCommission({ unitPrice: 1500, qty: 1, pct });
  assert.equal(encComm, 600);

  // Cashier loads encounter + adds 1 extra medicine, pays 3000 DZD on credit
  const cartItems = [
    { catalogId: 'srv_1', type: 'service', vetId: 'vet_real', qty: 1, unitPriceDzd: 1500, isCommissionable: true, commissionDzd: 600 },
    { catalogId: 'prd_1', type: 'product', qty: 2, unitPriceDzd: 2000, costDzd: 1000, isCommissionable: false, commissionDzd: 0 }
  ];
  const totals = computeSaleTotals({ items: cartItems, discountDzd: 0, paidDzd: 3000, paymentMethod: 'credit' });
  assert.equal(totals.netTotalDzd, 5500);
  assert.equal(totals.paidDzd, 3000);
  assert.equal(totals.dueDzd, 2500);
  assert.equal(totals.paymentStatus, 'partial');

  // Stock deducts 10 -> 8
  branchStock[stockKey('br_1', 'prd_1')] -= 2;
  assert.equal(getBranchStock(branchStock, 'prd_1', 'br_1'), 8);
  assert.equal(getStockStatus(8, med.minStock), 'ok');

  // Collect remaining 2500 DZD debt
  const settled = applyDebtPayment(totals, 2500);
  assert.equal(settled.dueDzd, 0);
  assert.equal(settled.paymentStatus, 'paid');

  // Commission earned = 600, after payout of 600 -> 0 due
  const sale = { status: 'completed', branchId: 'br_1', vetId: 'vet_real', createdAt: new Date().toISOString(), items: cartItems };
  const beforePay = computeVetCommissionSummary({ vet, sales: [sale], encounters: [], payouts: [] });
  assert.equal(beforePay.balanceDueDzd, 600);
  const afterPay = computeVetCommissionSummary({
    vet,
    sales: [sale],
    encounters: [],
    payouts: [{ vetId: 'vet_real', branchId: 'br_1', amountDzd: 600, createdAt: new Date().toISOString() }]
  });
  assert.equal(afterPay.balanceDueDzd, 0);

  // Void restores stock 8 -> 10
  branchStock[stockKey('br_1', 'prd_1')] += 2;
  assert.equal(getBranchStock(branchStock, 'prd_1', 'br_1'), 10);
});
