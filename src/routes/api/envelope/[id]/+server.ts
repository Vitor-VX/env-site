import type { RequestHandler } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private';

export const GET: RequestHandler = async ({ params }) => {
  if (!params.id) return new Response(JSON.stringify({ error: 'Envelope inválido.' }), { status: 400 });

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: ws as unknown as typeof WebSocket }
  });
  const query = supabase
    .from('envelope_submissions')
    .select('*')
    .in('payment_status', ['paid', 'free']);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(params.id);
  const { data, error } = await (isUuid
    ? query.eq('id', params.id).maybeSingle()
    : query.eq('public_slug', params.id).maybeSingle());

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  if (!data) return new Response(JSON.stringify({ error: 'Envelope não encontrado ou pagamento pendente.' }), { status: 404 });

  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });
};