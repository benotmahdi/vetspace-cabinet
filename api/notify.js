/**
 * Vercel Serverless Function — Web Push dispatch hook.
 * Requires `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`,
 * `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `npm install web-push`.
 */
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!body?.title) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing title' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    const configured =
      Boolean(process.env.VAPID_PUBLIC_KEY) &&
      Boolean(process.env.VAPID_PRIVATE_KEY) &&
      Boolean(process.env.SUPABASE_URL) &&
      Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
    if (!configured) {
      return new Response(JSON.stringify({ ok: false, error: 'Push notifications not configured on server' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({ ok: false, error: 'Install web-push and wire subscription query to activate' }), {
      status: 501,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err?.message || 'Notify error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
