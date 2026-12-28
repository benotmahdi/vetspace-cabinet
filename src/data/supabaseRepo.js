import { supabase } from './supabaseClient.js';
import { stockKey } from '../utils/logic.js';

/**
 * Full Supabase PostgreSQL repository for production cloud mode.
 * Maps snake_case DB rows <-> camelCase app state cleanly.
 */

export function mapDatabaseRows({
  branches = [],
  staff = [],
  owners = [],
  pets = [],
  catalog = [],
  stock = [],
  rules = [],
  encounters = [],
  sales = [],
  payouts = [],
  appointments = [],
  movements = [],
  notifications = [],
  auditLogs = []
}) {
  const branchStock = {};
  for (const row of stock) {
    branchStock[stockKey(row.branch_id, row.product_id)] = Number(row.quantity) || 0;
  }
  return {
    version: 1,
    branches: branches.map((b) => ({
      id: b.id, name: b.name, code: b.code, address: b.address || '', phone: b.phone || '', active: Boolean(b.active), isMain: Boolean(b.is_main)
    })),
    staff: staff.map((s) => ({
      id: s.id, username: s.username, fullName: s.full_name, role: s.role, branchId: s.branch_id, phone: s.phone || '', defaultCommissionPct: Number(s.default_commission_pct) || 0, active: Boolean(s.active)
    })),
    owners: owners.map((o) => ({
      id: o.id, fullName: o.full_name, phone: o.phone || '', email: o.email || '', address: o.address || '', notes: o.notes || '', branchId: o.branch_id, createdAt: o.created_at
    })),
    pets: pets.map((p) => ({
      id: p.id, ownerId: p.owner_id, name: p.name, species: p.species, breed: p.breed || '', sex: p.sex || 'unknown', birthDate: p.birth_date || '', weightKg: p.weight_kg, color: p.color || '', allergies: p.allergies || '', notes: p.notes || '', createdAt: p.created_at
    })),
    catalog: catalog.map((c) => ({
      id: c.id, type: c.type, sku: c.sku || '', name: c.name, nameFr: c.name_fr || c.name, nameAr: c.name_ar || c.name, nameEn: c.name_en || c.name, category: c.category, priceDzd: Number(c.price_dzd) || 0, costDzd: Number(c.cost_dzd) || 0, minStock: Number(c.min_stock) || 0, unit: c.unit || 'u', batchNumber: c.batch_number || '', expiryDate: c.expiry_date || '', supplier: c.supplier || '', isCommissionable: Boolean(c.is_commissionable), defaultCommissionPct: Number(c.default_commission_pct) || 0, active: Boolean(c.active)
    })),
    branchStock,
    commissionRules: rules.map((r) => ({
      id: r.id, vetId: r.vet_id, serviceId: r.service_id, category: r.category, percentage: Number(r.percentage) || 0, active: Boolean(r.active), note: r.note || ''
    })),
    encounters: encounters.map((e) => ({
      id: e.id, code: e.code, branchId: e.branch_id, vetId: e.vet_id, ownerId: e.owner_id, petId: e.pet_id, chiefComplaint: e.chief_complaint || '', diagnosis: e.diagnosis || '', treatmentNotes: e.treatment_notes || '', weightKg: e.weight_kg, temperatureC: e.temperature_c, nextVisitDate: e.next_visit_date || '', items: e.items || [], totalDzd: Number(e.total_dzd) || 0, totalCommissionDzd: Number(e.total_commission_dzd) || 0, status: e.status, createdAt: e.created_at
    })),
    sales: sales.map((s) => ({
      id: s.id, code: s.code, branchId: s.branch_id, encounterId: s.encounter_id, ownerId: s.owner_id, petId: s.pet_id, vetId: s.vet_id, cashierId: s.cashier_id, items: s.items || [], subtotalDzd: Number(s.subtotal_dzd) || 0, discountDzd: Number(s.discount_dzd) || 0, netTotalDzd: Number(s.net_total_dzd) || 0, paidDzd: Number(s.paid_dzd) || 0, dueDzd: Number(s.due_dzd) || 0, paymentMethod: s.payment_method, paymentStatus: s.payment_status, status: s.status, payments: s.payments || [], createdAt: s.created_at
    })),
    commissionPayouts: payouts.map((p) => ({
      id: p.id, vetId: p.vet_id, branchId: p.branch_id, amountDzd: Number(p.amount_dzd) || 0, periodLabel: p.period_label || '', method: p.method || 'cash', note: p.note || '', paidBy: p.paid_by_name || '', createdAt: p.created_at
    })),
    appointments: appointments.map((a) => ({
      id: a.id, branchId: a.branch_id, ownerId: a.owner_id, petId: a.pet_id, vetId: a.vet_id, scheduledAt: a.scheduled_at, reason: a.reason || '', status: a.status, notes: a.notes || '', createdAt: a.created_at
    })),
    stockMovements: movements.map((m) => ({
      id: m.id, productId: m.product_id, branchId: m.branch_id, deltaQty: Number(m.delta_qty) || 0, reason: m.reason, supplier: m.supplier || '', batchNumber: m.batch_number || '', expiryDate: m.expiry_date || '', unitCostDzd: Number(m.unit_cost_dzd) || 0, note: m.note || '', createdBy: m.created_by_name || '', createdAt: m.created_at
    })),
    notifications: notifications.map((n) => ({
      id: n.id, type: n.type, title: n.title, body: n.body || '', url: n.url || '/', targetRole: n.target_role || null, branchId: n.branch_id || null, read: Boolean(n.read), createdAt: n.created_at
    })),
    auditLogs: auditLogs.map((a) => ({
      id: a.id, actor: a.actor_name || '', role: a.actor_role || '', action: a.action, details: a.details || '', createdAt: a.created_at
    }))
  };
}

export async function fetchAllCloudState() {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  const [
    branchesRes,
    staffRes,
    ownersRes,
    petsRes,
    catalogRes,
    stockRes,
    rulesRes,
    encRes,
    salesRes,
    payoutsRes,
    aptRes,
    movRes,
    ntfRes,
    audRes
  ] = await Promise.all([
    supabase.from('branches').select('*').order('created_at'),
    supabase.from('staff_accounts').select('id, username, full_name, role, branch_id, phone, default_commission_pct, active'),
    supabase.from('owners').select('*').order('created_at', { ascending: false }),
    supabase.from('pets').select('*').order('created_at', { ascending: false }),
    supabase.from('catalog_items').select('*').order('name'),
    supabase.from('branch_stock').select('*'),
    supabase.from('commission_rules').select('*').order('created_at', { ascending: false }),
    supabase.from('encounters').select('*').order('created_at', { ascending: false }),
    supabase.from('sales').select('*').order('created_at', { ascending: false }),
    supabase.from('commission_payouts').select('*').order('created_at', { ascending: false }),
    supabase.from('appointments').select('*').order('scheduled_at'),
    supabase.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100),
    supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200)
  ]);

  if (branchesRes.error) return { ok: false, error: branchesRes.error.message };

  return {
    ok: true,
    data: mapDatabaseRows({
      branches: branchesRes.data || [],
      staff: staffRes.data || [],
      owners: ownersRes.data || [],
      pets: petsRes.data || [],
      catalog: catalogRes.data || [],
      stock: stockRes.data || [],
      rules: rulesRes.data || [],
      encounters: encRes.data || [],
      sales: salesRes.data || [],
      payouts: payoutsRes.data || [],
      appointments: aptRes.data || [],
      movements: movRes.data || [],
      notifications: ntfRes.data || [],
      auditLogs: audRes.data || []
    })
  };
}

export async function cloudInsertAudit(actor, action, details) {
  if (!supabase) return;
  await supabase.from('audit_logs').insert({
    actor_id: actor?.id || null,
    actor_name: actor?.fullName || 'System',
    actor_role: actor?.role || 'system',
    action,
    details
  }).catch(() => undefined);
}

export async function cloudInsertNotification(ntf) {
  if (!supabase) return;
  await supabase.from('notifications').insert({
    type: ntf.type,
    title: ntf.title,
    body: ntf.body || '',
    url: ntf.url || '/',
    target_role: ntf.targetRole || null,
    branch_id: ntf.branchId || null,
    read: false
  }).catch(() => undefined);
}

export async function cloudManageStaff(payload) {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  const { data, error } = await supabase.functions.invoke('manage-staff-account', {
    body: payload
  });
  if (error) return { ok: false, error: error.message };
  if (data?.error) return { ok: false, error: data.error };
  return { ok: true, data };
}

export async function cloudSyncOperation(op, payload) {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  switch (op) {
    case 'upsertBranch': {
      const row = {
        id: payload.id,
        name: payload.name,
        code: payload.code,
        address: payload.address || '',
        phone: payload.phone || '',
        active: payload.active !== false,
        is_main: Boolean(payload.isMain)
      };
      const { error } = await supabase.from('branches').upsert(row);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'createOwner': {
      const { error } = await supabase.from('owners').insert({
        id: payload.id,
        full_name: payload.fullName,
        phone: payload.phone || '',
        email: payload.email || '',
        address: payload.address || '',
        notes: payload.notes || '',
        branch_id: payload.branchId || null
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'updateOwner': {
      const patch = {};
      if (payload.fullName !== undefined) patch.full_name = payload.fullName;
      if (payload.phone !== undefined) patch.phone = payload.phone;
      if (payload.email !== undefined) patch.email = payload.email;
      if (payload.address !== undefined) patch.address = payload.address;
      if (payload.notes !== undefined) patch.notes = payload.notes;
      const { error } = await supabase.from('owners').update(patch).eq('id', payload.id);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'upsertPet': {
      const { error } = await supabase.from('pets').upsert({
        id: payload.id,
        owner_id: payload.ownerId,
        name: payload.name,
        species: payload.species || 'dog',
        breed: payload.breed || '',
        sex: payload.sex || 'unknown',
        birth_date: payload.birthDate || null,
        weight_kg: payload.weightKg ?? null,
        color: payload.color || '',
        allergies: payload.allergies || '',
        notes: payload.notes || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'upsertCatalog': {
      const { error } = await supabase.from('catalog_items').upsert({
        id: payload.id,
        type: payload.type,
        sku: payload.sku || '',
        name: payload.name,
        name_fr: payload.nameFr || payload.name,
        name_ar: payload.nameAr || payload.name,
        name_en: payload.nameEn || payload.name,
        category: payload.category,
        price_dzd: payload.priceDzd,
        cost_dzd: payload.costDzd,
        min_stock: payload.minStock,
        unit: payload.unit,
        batch_number: payload.batchNumber || '',
        expiry_date: payload.expiryDate || null,
        supplier: payload.supplier || '',
        is_commissionable: Boolean(payload.isCommissionable),
        default_commission_pct: Number(payload.defaultCommissionPct) || 0,
        active: payload.active !== false
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'adjustStock': {
      const { error } = await supabase.rpc('adjust_branch_stock', {
        p_branch_id: payload.branchId,
        p_product_id: payload.productId,
        p_delta_qty: payload.deltaQty,
        p_reason: payload.reason || 'restock',
        p_supplier: payload.supplier || '',
        p_batch_number: payload.batchNumber || '',
        p_expiry_date: payload.expiryDate || null,
        p_unit_cost_dzd: payload.unitCostDzd !== '' && payload.unitCostDzd !== null ? Number(payload.unitCostDzd) : null,
        p_note: payload.note || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'transferStock': {
      const { error } = await supabase.rpc('transfer_branch_stock', {
        p_product_id: payload.productId,
        p_from_branch_id: payload.fromBranchId,
        p_to_branch_id: payload.toBranchId,
        p_qty: Number(payload.qty),
        p_note: payload.note || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'upsertRule': {
      const { error } = await supabase.from('commission_rules').upsert({
        id: payload.id,
        vet_id: payload.vetId || null,
        service_id: payload.serviceId || null,
        category: payload.category || null,
        percentage: payload.percentage,
        active: payload.active !== false,
        note: payload.note || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'deleteRule': {
      const { error } = await supabase.from('commission_rules').delete().eq('id', payload.id);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'recordPayout': {
      const { error } = await supabase.from('commission_payouts').insert({
        id: payload.id,
        vet_id: payload.vetId,
        branch_id: payload.branchId || null,
        amount_dzd: payload.amountDzd,
        period_label: payload.periodLabel || '',
        method: payload.method || 'cash',
        note: payload.note || '',
        paid_by: payload.paidById || null,
        paid_by_name: payload.paidBy || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'createAppointment': {
      const { error } = await supabase.from('appointments').insert({
        id: payload.id,
        branch_id: payload.branchId,
        owner_id: payload.ownerId,
        pet_id: payload.petId,
        vet_id: payload.vetId || null,
        scheduled_at: payload.scheduledAt,
        reason: payload.reason || '',
        status: payload.status || 'waiting',
        notes: payload.notes || ''
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'updateAppointmentStatus': {
      const { error } = await supabase.from('appointments').update({ status: payload.status }).eq('id', payload.id);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'createEncounter': {
      const { error } = await supabase.from('encounters').insert({
        id: payload.id,
        code: payload.code,
        branch_id: payload.branchId,
        vet_id: payload.vetId,
        owner_id: payload.ownerId,
        pet_id: payload.petId,
        chief_complaint: payload.chiefComplaint || '',
        diagnosis: payload.diagnosis || '',
        treatment_notes: payload.treatmentNotes || '',
        weight_kg: payload.weightKg ?? null,
        temperature_c: payload.temperatureC ?? null,
        next_visit_date: payload.nextVisitDate || null,
        items: payload.items || [],
        total_dzd: payload.totalDzd,
        total_commission_dzd: payload.totalCommissionDzd,
        status: 'pending'
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'cancelEncounter': {
      const { error } = await supabase.from('encounters').update({ status: 'cancelled' }).eq('id', payload.id);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'checkoutSale': {
      const { error } = await supabase.rpc('checkout_sale_atomic', {
        p_sale: {
          id: payload.id,
          code: payload.code,
          branch_id: payload.branchId,
          encounter_id: payload.encounterId || '',
          owner_id: payload.ownerId || '',
          pet_id: payload.petId || '',
          vet_id: payload.vetId || '',
          items: payload.items || [],
          subtotal_dzd: payload.subtotalDzd,
          discount_dzd: payload.discountDzd,
          net_total_dzd: payload.netTotalDzd,
          paid_dzd: payload.paidDzd,
          due_dzd: payload.dueDzd,
          payment_method: payload.paymentMethod,
          payment_status: payload.paymentStatus,
          payments: payload.payments || []
        }
      });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'updateSalePayment': {
      const { error } = await supabase
        .from('sales')
        .update({
          paid_dzd: payload.paidDzd,
          due_dzd: payload.dueDzd,
          payment_status: payload.paymentStatus,
          payments: payload.payments
        })
        .eq('id', payload.id);
      if (!error && payload.encounterId && payload.dueDzd === 0) {
        await supabase.from('encounters').update({ status: 'paid' }).eq('id', payload.encounterId);
      }
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'voidSale': {
      const { error } = await supabase.rpc('void_sale_atomic', { p_sale_id: payload.id });
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    case 'markAllNotificationsRead': {
      const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false);
      return error ? { ok: false, error: error.message } : { ok: true };
    }
    default:
      return { ok: true };
  }
}

export function subscribeCloudRealtime(onChange) {
  if (!supabase) return () => {};
  const channel = supabase
    .channel('vetspace-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'encounters' }, () => onChange('encounters'))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => onChange('sales'))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'branch_stock' }, () => onChange('branch_stock'))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => onChange('notifications'))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => onChange('appointments'))
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
