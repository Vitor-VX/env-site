import type { RequestHandler } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!email || !email.includes('@')) return json({ error: 'Email inválido.' }, 400);

  try {
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { transport: ws as unknown as typeof WebSocket }
    });
    const { data, error } = await admin
      .from('envelope_submissions')
      .select('id, public_slug, title, photos, plan, payment_status, created_at')
      .eq('customer_email', email)
      .in('payment_status', ['paid', 'free'])
      .order('created_at', { ascending: false });

    if (error) return json({ error: error.message }, 500);
    if (!data?.length) return json({ error: 'Nenhum envelope encontrado para este email.' }, 404);
    return json({ envelopes: data ?? [] });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Erro ao carregar envelopes.' }, 500);
  }
};