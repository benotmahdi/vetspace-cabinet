import { createClient } from '@supabase/supabase-js';

const dryRun = !process.argv.includes('--confirm');
const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const username = (process.env.OWNER_USERNAME || 'admin').trim().toLowerCase();
const password = process.env.OWNER_PASSWORD || '';
const fullName = process.env.OWNER_FULL_NAME || 'Vet Space Admin';
const branchName = process.env.MAIN_BRANCH_NAME || 'Cabinet Vet Space';
const branchCode = (process.env.MAIN_BRANCH_CODE || 'MAIN').toUpperCase();

if (!url || !serviceKey || password.length < 8) {
  console.error('Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or OWNER_PASSWORD (min 8 chars).');
  process.exit(1);
}

console.log(dryRun ? '[DRY RUN]' : '[CONFIRMED]', { url, username, fullName, branchName, branchCode });
if (dryRun) {
  console.log('Re-run with --confirm to create main branch and admin account.');
  process.exit(0);
}

const supabase = createClient(url, serviceKey);

const { data: branch, error: brErr } = await supabase
  .from('branches')
  .upsert({ name: branchName, code: branchCode, is_main: true, active: true }, { onConflict: 'code' })
  .select()
  .single();
if (brErr) throw brErr;

const email = username.includes('@') ? username : `${username}@vetspace.internal`;
const { data: created, error: authErr } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true
});
if (authErr) throw authErr;

const { error: staffErr } = await supabase.from('staff_accounts').insert({
  id: created.user.id,
  username,
  full_name: fullName,
  role: 'admin',
  branch_id: null,
  active: true
});
if (staffErr) throw staffErr;

console.log('Bootstrap complete:', { branchId: branch.id, adminId: created.user.id, username });
