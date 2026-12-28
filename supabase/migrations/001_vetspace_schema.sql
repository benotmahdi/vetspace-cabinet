-- ============================================================================
-- Vet Space — Production PostgreSQL Schema (Supabase + RLS + Atomic RPCs)
-- Currency: DZD | Multi-Branch | Admin / Vet / Vendor (Cashier)
-- Zero demo/test data seeded. Run scripts/bootstrap-prod.mjs for initial Admin.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. BRANCHES
create table if not exists public.branches (
  id text primary key default ('br_' || encode(gen_random_bytes(8), 'hex')),
  name text not null,
  code text not null unique,
  address text default '',
  phone text default '',
  active boolean not null default true,
  is_main boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. STAFF ACCOUNTS (linked to auth.users.id)
create table if not exists public.staff_accounts (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  full_name text not null,
  role text not null check (role in ('admin', 'vet', 'vendor')),
  branch_id text references public.branches(id) on delete set null,
  phone text default '',
  default_commission_pct numeric(5,2) not null default 0 check (default_commission_pct >= 0 and default_commission_pct <= 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Hardened helper functions for RLS (fixed search_path)
create or replace function public.current_staff_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.staff_accounts where id = auth.uid() and active = true;
$$;

create or replace function public.current_staff_name()
returns text language sql stable security definer set search_path = public as $$
  select full_name from public.staff_accounts where id = auth.uid() and active = true;
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_staff_role() = 'admin', false);
$$;

create or replace function public.is_active_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_accounts where id = auth.uid() and active = true);
$$;

-- 3. OWNERS & PETS
create table if not exists public.owners (
  id text primary key default ('ow_' || encode(gen_random_bytes(8), 'hex')),
  full_name text not null,
  phone text default '',
  email text default '',
  address text default '',
  notes text default '',
  branch_id text references public.branches(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.pets (
  id text primary key default ('pet_' || encode(gen_random_bytes(8), 'hex')),
  owner_id text not null references public.owners(id) on delete cascade,
  name text not null,
  species text not null default 'dog' check (species in ('dog', 'cat', 'bird', 'rabbit', 'livestock', 'other')),
  breed text default '',
  sex text default 'unknown' check (sex in ('male', 'female', 'unknown')),
  birth_date date,
  weight_kg numeric(8,2),
  color text default '',
  allergies text default '',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 4. CATALOG (Services + Medicines/Products)
create table if not exists public.catalog_items (
  id text primary key default ('itm_' || encode(gen_random_bytes(8), 'hex')),
  type text not null check (type in ('product', 'service')),
  sku text default '',
  name text not null,
  name_fr text default '',
  name_ar text default '',
  name_en text default '',
  category text not null,
  price_dzd numeric(12,2) not null default 0 check (price_dzd >= 0),
  cost_dzd numeric(12,2) not null default 0 check (cost_dzd >= 0),
  min_stock integer not null default 5 check (min_stock >= 0),
  unit text default 'boîte',
  batch_number text default '',
  expiry_date date,
  supplier text default '',
  is_commissionable boolean not null default false,
  default_commission_pct numeric(5,2) not null default 0 check (default_commission_pct >= 0 and default_commission_pct <= 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. BRANCH STOCK
create table if not exists public.branch_stock (
  branch_id text not null references public.branches(id) on delete cascade,
  product_id text not null references public.catalog_items(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  primary key (branch_id, product_id)
);

-- 6. COMMISSION RULES (Admin-managed ONLY)
create table if not exists public.commission_rules (
  id text primary key default ('cr_' || encode(gen_random_bytes(8), 'hex')),
  vet_id uuid references public.staff_accounts(id) on delete cascade,
  service_id text references public.catalog_items(id) on delete cascade,
  category text,
  percentage numeric(5,2) not null check (percentage >= 0 and percentage <= 100),
  active boolean not null default true,
  note text default '',
  created_at timestamptz not null default now()
);

-- 7. ENCOUNTERS (Vet -> Cashier)
create table if not exists public.encounters (
  id text primary key default ('enc_' || encode(gen_random_bytes(8), 'hex')),
  code text not null unique,
  branch_id text not null references public.branches(id),
  vet_id uuid not null references public.staff_accounts(id),
  owner_id text not null references public.owners(id),
  pet_id text not null references public.pets(id),
  chief_complaint text default '',
  diagnosis text default '',
  treatment_notes text default '',
  weight_kg numeric(8,2),
  temperature_c numeric(4,1),
  next_visit_date date,
  items jsonb not null default '[]'::jsonb,
  total_dzd numeric(12,2) not null default 0,
  total_commission_dzd numeric(12,2) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'partial', 'paid', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 8. SALES & PAYMENTS
create table if not exists public.sales (
  id text primary key default ('sale_' || encode(gen_random_bytes(8), 'hex')),
  code text not null unique,
  branch_id text not null references public.branches(id),
  encounter_id text references public.encounters(id),
  owner_id text references public.owners(id),
  pet_id text references public.pets(id),
  vet_id uuid references public.staff_accounts(id),
  cashier_id uuid references public.staff_accounts(id),
  items jsonb not null default '[]'::jsonb,
  subtotal_dzd numeric(12,2) not null default 0,
  discount_dzd numeric(12,2) not null default 0,
  net_total_dzd numeric(12,2) not null default 0,
  paid_dzd numeric(12,2) not null default 0,
  due_dzd numeric(12,2) not null default 0,
  payment_method text not null check (payment_method in ('cash', 'card', 'transfer', 'credit')),
  payment_status text not null check (payment_status in ('paid', 'partial', 'unpaid')),
  status text not null default 'completed' check (status in ('completed', 'cancelled')),
  payments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 9. COMMISSION PAYOUTS
create table if not exists public.commission_payouts (
  id text primary key default ('cp_' || encode(gen_random_bytes(8), 'hex')),
  vet_id uuid not null references public.staff_accounts(id),
  branch_id text references public.branches(id),
  amount_dzd numeric(12,2) not null check (amount_dzd > 0),
  period_label text default '',
  method text default 'cash',
  note text default '',
  paid_by uuid references public.staff_accounts(id),
  paid_by_name text default '',
  created_at timestamptz not null default now()
);

-- 10. APPOINTMENTS / QUEUE & FOLLOW-UPS
create table if not exists public.appointments (
  id text primary key default ('apt_' || encode(gen_random_bytes(8), 'hex')),
  branch_id text not null references public.branches(id),
  owner_id text not null references public.owners(id),
  pet_id text not null references public.pets(id),
  vet_id uuid references public.staff_accounts(id),
  scheduled_at timestamptz not null default now(),
  reason text default '',
  status text not null default 'waiting' check (status in ('waiting', 'scheduled', 'in_progress', 'done', 'cancelled')),
  notes text default '',
  created_at timestamptz not null default now()
);

-- 11. STOCK MOVEMENTS
create table if not exists public.stock_movements (
  id text primary key default ('sm_' || encode(gen_random_bytes(8), 'hex')),
  product_id text not null references public.catalog_items(id),
  branch_id text not null references public.branches(id),
  delta_qty integer not null,
  reason text not null,
  supplier text default '',
  batch_number text default '',
  expiry_date date,
  unit_cost_dzd numeric(12,2) not null default 0,
  note text default '',
  created_by_name text default '',
  created_at timestamptz not null default now()
);

-- 12. NOTIFICATIONS & AUDIT LOGS
create table if not exists public.notifications (
  id text primary key default ('ntf_' || encode(gen_random_bytes(8), 'hex')),
  type text not null,
  title text not null,
  body text default '',
  url text default '/',
  target_role text,
  branch_id text references public.branches(id),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id text primary key default ('aud_' || encode(gen_random_bytes(8), 'hex')),
  actor_id uuid references auth.users(id),
  actor_name text default '',
  actor_role text default '',
  action text not null,
  details text default '',
  created_at timestamptz not null default now()
);

-- 13. WEB PUSH SUBSCRIPTIONS
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff_accounts(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  device_label text default '',
  created_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_encounters_branch_status on public.encounters(branch_id, status);
create index if not exists idx_encounters_vet on public.encounters(vet_id);
create index if not exists idx_sales_branch_created on public.sales(branch_id, created_at desc);
create index if not exists idx_sales_owner on public.sales(owner_id);
create index if not exists idx_pets_owner on public.pets(owner_id);
create index if not exists idx_movements_product on public.stock_movements(product_id, created_at desc);
create index if not exists idx_audit_created on public.audit_logs(created_at desc);

-- ============================================================================
-- ATOMIC ACID RPCs (Stock integrity + Debt payments + Void restore)
-- ============================================================================

create or replace function public.adjust_branch_stock(
  p_branch_id text,
  p_product_id text,
  p_delta_qty integer,
  p_reason text default 'restock',
  p_supplier text default '',
  p_batch_number text default '',
  p_expiry_date date default null,
  p_unit_cost_dzd numeric default null,
  p_note text default ''
)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_curr integer := 0;
  v_next integer := 0;
  v_actor text := coalesce(public.current_staff_name(), 'Staff');
  v_role text := public.current_staff_role();
begin
  if not public.is_active_staff() then
    raise exception 'Unauthorized';
  end if;
  if v_role <> 'admin' and p_reason not in ('sale') then
    raise exception 'Forbidden: only admin can adjust stock manually';
  end if;

  insert into public.branch_stock (branch_id, product_id, quantity)
  values (p_branch_id, p_product_id, 0)
  on conflict (branch_id, product_id) do nothing;

  select quantity into v_curr
  from public.branch_stock
  where branch_id = p_branch_id and product_id = p_product_id
  for update;

  v_next := v_curr + p_delta_qty;
  if v_next < 0 then
    raise exception 'Insufficient stock (available: %, requested delta: %)', v_curr, p_delta_qty;
  end if;

  update public.branch_stock
  set quantity = v_next
  where branch_id = p_branch_id and product_id = p_product_id;

  if v_role = 'admin' and (p_batch_number <> '' or p_expiry_date is not null or p_supplier <> '' or p_unit_cost_dzd is not null) then
    update public.catalog_items set
      batch_number = case when p_batch_number <> '' then p_batch_number else batch_number end,
      expiry_date = coalesce(p_expiry_date, expiry_date),
      supplier = case when p_supplier <> '' then p_supplier else supplier end,
      cost_dzd = coalesce(p_unit_cost_dzd, cost_dzd)
    where id = p_product_id;
  end if;

  insert into public.stock_movements (product_id, branch_id, delta_qty, reason, supplier, batch_number, expiry_date, unit_cost_dzd, note, created_by_name)
  values (p_product_id, p_branch_id, p_delta_qty, p_reason, p_supplier, p_batch_number, p_expiry_date, coalesce(p_unit_cost_dzd, 0), p_note, v_actor);

  return v_next;
end;
$$;

create or replace function public.transfer_branch_stock(
  p_product_id text,
  p_from_branch_id text,
  p_to_branch_id text,
  p_qty integer,
  p_note text default ''
)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin only';
  end if;
  if p_from_branch_id = p_to_branch_id or p_qty <= 0 then
    raise exception 'Invalid transfer parameters';
  end if;

  perform public.adjust_branch_stock(p_from_branch_id, p_product_id, -p_qty, 'transfer_out', '', '', null, null, coalesce(nullif(p_note,''), 'Transfer to ' || p_to_branch_id));
  perform public.adjust_branch_stock(p_to_branch_id, p_product_id, p_qty, 'transfer_in', '', '', null, null, coalesce(nullif(p_note,''), 'Transfer from ' || p_from_branch_id));
end;
$$;

create or replace function public.checkout_sale_atomic(p_sale jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_role text := public.current_staff_role();
  v_actor text := coalesce(public.current_staff_name(), 'Cashier');
  v_branch text := p_sale->>'branch_id';
  v_enc_id text := nullif(p_sale->>'encounter_id', '');
  v_items jsonb := coalesce(p_sale->'items', '[]'::jsonb);
  v_item jsonb;
  v_curr integer;
  v_qty integer;
  v_prod_id text;
  v_sale_id text := coalesce(nullif(p_sale->>'id', ''), 'sale_' || encode(gen_random_bytes(8), 'hex'));
  v_code text := p_sale->>'code';
  v_due numeric := coalesce((p_sale->>'due_dzd')::numeric, 0);
  v_prod_name text;
  v_min_stock integer;
  v_row public.sales;
begin
  if v_role not in ('admin', 'vendor') then
    raise exception 'Forbidden: only admin or vendor can checkout sales';
  end if;

  -- Lock & decrement product stock atomically
  for v_item in select * from jsonb_array_elements(v_items)
  loop
    if (v_item->>'type') = 'product' then
      v_prod_id := v_item->>'catalogId';
      v_qty := greatest(1, coalesce((v_item->>'qty')::integer, 1));

      insert into public.branch_stock (branch_id, product_id, quantity)
      values (v_branch, v_prod_id, 0)
      on conflict (branch_id, product_id) do nothing;

      select quantity into v_curr
      from public.branch_stock
      where branch_id = v_branch and product_id = v_prod_id
      for update;

      if v_curr < v_qty then
        raise exception 'Insufficient stock for % (available: %)', v_prod_id, v_curr;
      end if;

      update public.branch_stock
      set quantity = v_curr - v_qty
      where branch_id = v_branch and product_id = v_prod_id;

      select name, min_stock into v_prod_name, v_min_stock from public.catalog_items where id = v_prod_id;

      insert into public.stock_movements (product_id, branch_id, delta_qty, reason, note, created_by_name)
      values (v_prod_id, v_branch, -v_qty, 'sale', 'Vente ' || v_code, v_actor);

      if (v_curr - v_qty) <= coalesce(v_min_stock, 0) then
        insert into public.notifications (type, title, body, url, target_role, branch_id)
        values ('low_stock', 'Stock faible — ' || coalesce(v_prod_name, v_prod_id), (v_curr - v_qty)::text || ' restant(s).', '/admin', 'admin', v_branch);
      end if;
    end if;
  end loop;

  insert into public.sales (
    id, code, branch_id, encounter_id, owner_id, pet_id, vet_id, cashier_id,
    items, subtotal_dzd, discount_dzd, net_total_dzd, paid_dzd, due_dzd,
    payment_method, payment_status, status, payments
  )
  values (
    v_sale_id,
    v_code,
    v_branch,
    v_enc_id,
    nullif(p_sale->>'owner_id', ''),
    nullif(p_sale->>'pet_id', ''),
    nullif(p_sale->>'vet_id', '')::uuid,
    auth.uid(),
    v_items,
    coalesce((p_sale->>'subtotal_dzd')::numeric, 0),
    coalesce((p_sale->>'discount_dzd')::numeric, 0),
    coalesce((p_sale->>'net_total_dzd')::numeric, 0),
    coalesce((p_sale->>'paid_dzd')::numeric, 0),
    v_due,
    coalesce(p_sale->>'payment_method', 'cash'),
    coalesce(p_sale->>'payment_status', 'paid'),
    'completed',
    coalesce(p_sale->'payments', '[]'::jsonb)
  )
  returning * into v_row;

  if v_enc_id is not null then
    update public.encounters
    set status = case when v_due > 0 then 'partial' else 'paid' end
    where id = v_enc_id;
  end if;

  insert into public.audit_logs (actor_id, actor_name, actor_role, action, details)
  values (auth.uid(), v_actor, v_role, case when v_due > 0 then 'sale.credit' else 'sale.complete' end, v_code || ' — ' || coalesce(p_sale->>'net_total_dzd','0') || ' DZD');

  return to_jsonb(v_row);
end;
$$;

create or replace function public.void_sale_atomic(p_sale_id text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_sale public.sales;
  v_item jsonb;
  v_actor text := coalesce(public.current_staff_name(), 'Admin');
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin only';
  end if;

  select * into v_sale from public.sales where id = p_sale_id for update;
  if not found or v_sale.status = 'cancelled' then
    return;
  end if;

  update public.sales set status = 'cancelled', due_dzd = 0 where id = p_sale_id;

  for v_item in select * from jsonb_array_elements(coalesce(v_sale.items, '[]'::jsonb))
  loop
    if (v_item->>'type') = 'product' then
      insert into public.branch_stock (branch_id, product_id, quantity)
      values (v_sale.branch_id, v_item->>'catalogId', 0)
      on conflict (branch_id, product_id) do nothing;

      update public.branch_stock
      set quantity = quantity + greatest(1, coalesce((v_item->>'qty')::integer, 1))
      where branch_id = v_sale.branch_id and product_id = (v_item->>'catalogId');

      insert into public.stock_movements (product_id, branch_id, delta_qty, reason, note, created_by_name)
      values (v_item->>'catalogId', v_sale.branch_id, greatest(1, coalesce((v_item->>'qty')::integer, 1)), 'void_restore', 'Annulation ' || v_sale.code, v_actor);
    end if;
  end loop;

  if v_sale.encounter_id is not null then
    update public.encounters set status = 'cancelled' where id = v_sale.encounter_id;
  end if;

  insert into public.audit_logs (actor_id, actor_name, actor_role, action, details)
  values (auth.uid(), v_actor, 'admin', 'sale.void', v_sale.code || ' annulée');
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.branches enable row level security;
alter table public.staff_accounts enable row level security;
alter table public.owners enable row level security;
alter table public.pets enable row level security;
alter table public.catalog_items enable row level security;
alter table public.branch_stock enable row level security;
alter table public.commission_rules enable row level security;
alter table public.encounters enable row level security;
alter table public.sales enable row level security;
alter table public.commission_payouts enable row level security;
alter table public.appointments enable row level security;
alter table public.stock_movements enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "staff_read_branches" on public.branches for select using (public.is_active_staff());
create policy "admin_write_branches" on public.branches for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_read_staff" on public.staff_accounts for select using (public.is_active_staff());
create policy "admin_write_staff" on public.staff_accounts for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_all_owners" on public.owners for all using (public.is_active_staff()) with check (public.is_active_staff());
create policy "staff_all_pets" on public.pets for all using (public.is_active_staff()) with check (public.is_active_staff());

create policy "staff_read_catalog" on public.catalog_items for select using (public.is_active_staff());
create policy "admin_write_catalog" on public.catalog_items for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_read_stock" on public.branch_stock for select using (public.is_active_staff());
create policy "admin_write_stock" on public.branch_stock for all using (public.is_admin()) with check (public.is_admin());

-- ONLY Admin can edit commission rules!
create policy "staff_read_rules" on public.commission_rules for select using (public.is_active_staff());
create policy "admin_write_rules" on public.commission_rules for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_read_encounters" on public.encounters for select using (public.is_active_staff());
create policy "vet_admin_write_encounters" on public.encounters for insert with check (public.current_staff_role() in ('admin', 'vet'));
create policy "staff_update_encounters" on public.encounters for update using (public.current_staff_role() in ('admin', 'vet', 'vendor'));

create policy "staff_read_sales" on public.sales for select using (public.is_active_staff());
create policy "vendor_admin_write_sales" on public.sales for insert with check (public.current_staff_role() in ('admin', 'vendor'));
create policy "vendor_admin_update_sales" on public.sales for update using (public.current_staff_role() in ('admin', 'vendor'));

create policy "staff_read_payouts" on public.commission_payouts for select using (public.is_admin() or vet_id = auth.uid());
create policy "admin_write_payouts" on public.commission_payouts for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_all_appointments" on public.appointments for all using (public.is_active_staff()) with check (public.is_active_staff());
create policy "staff_read_movements" on public.stock_movements for select using (public.is_active_staff());
create policy "staff_insert_movements" on public.stock_movements for insert with check (public.is_active_staff());

create policy "staff_read_notifications" on public.notifications for select using (public.is_active_staff());
create policy "staff_write_notifications" on public.notifications for insert with check (public.is_active_staff());
create policy "staff_update_notifications" on public.notifications for update using (public.is_active_staff());

create policy "admin_read_audit" on public.audit_logs for select using (public.is_admin());
create policy "staff_insert_audit" on public.audit_logs for insert with check (public.is_active_staff());

create policy "own_push_subs" on public.push_subscriptions for all using (staff_id = auth.uid() or public.is_admin()) with check (staff_id = auth.uid() or public.is_admin());

-- Enable Realtime on operational tables (ignore errors if already added)
do $$
begin
  alter publication supabase_realtime add table public.encounters, public.sales, public.branch_stock, public.notifications, public.appointments;
exception when others then
  null;
end $$;
