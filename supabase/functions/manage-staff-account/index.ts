import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const authHeader = req.headers.get('Authorization') || '';
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const adminClient = createClient(supabaseUrl, serviceKey);
    const { data: caller } = await adminClient
      .from('staff_accounts')
      .select('role, active')
      .eq('id', user.id)
      .single();

    if (!caller || caller.role !== 'admin' || !caller.active) {
      return new Response(JSON.stringify({ error: 'Forbidden — Admin only' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const body = await req.json();
    const { action, username, password, fullName, role, branchId, phone, defaultCommissionPct, staffId, active } = body;

    if (action === 'create') {
      const cleanUser = String(username || '').trim().toLowerCase();
      const email = cleanUser.includes('@') ? cleanUser : `${cleanUser}@vetspace.internal`;
      const { data: created, error: authErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true
      });
      if (authErr || !created.user) throw authErr || new Error('Auth creation failed');

      const { error: dbErr } = await adminClient.from('staff_accounts').insert({
        id: created.user.id,
        username: cleanUser,
        full_name: fullName,
        role,
        branch_id: branchId || null,
        phone: phone || '',
        default_commission_pct: Number(defaultCommissionPct) || 0,
        active: true
      });
      if (dbErr) throw dbErr;

      return new Response(JSON.stringify({ ok: true, id: created.user.id }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (action === 'toggle_active' && staffId) {
      const { error } = await adminClient.from('staff_accounts').update({ active: Boolean(active) }).eq('id', staffId);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (action === 'reset_password' && staffId && password) {
      const { error } = await adminClient.auth.admin.updateUserById(staffId, { password });
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || 'Server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
