import type { RequestHandler } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import {
  HOTMART_WEBHOOK_TOKEN,
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY
} from '$env/static/private';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });

export const POST: RequestHandler = async ({ request }) => {
  if (HOTMART_WEBHOOK_TOKEN) {
    const receivedToken = request.headers.get('x-hotmart-secret');
    if (receivedToken !== HOTMART_WEBHOOK_TOKEN) return json({ error: 'Não autorizado.' }, 401);
  }

  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') return json({ error: 'Payload inválido.' }, 400);

  const data = (payload as any).data ?? {};
  const event = String((payload as any).event ?? data.purchase?.status ?? '').toUpperCase();
  const isApproved = ['PURCHASE_APPROVED', 'PURCHASE_COMPLETE', 'APPROVED', 'COMPLETED'].includes(event);
  if (!isApproved) return json({ ok: true, ignored: true });

  const email = data.buyer?.email ?? data.purchase?.buyer?.email ?? data.customer?.email;
  const transaction = data.purchase?.transaction ?? data.transaction ?? null;
  if (!email) return json({ error: 'Email do comprador não encontrado.' }, 400);

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { transport: ws as unknown as typeof WebSocket }
    });
    const normalizedEmail = String(email).trim().toLowerCase();
    const { error: accountError } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      email_confirm: true
    });

    if (accountError && !/already registered|already exists/i.test(accountError.message)) {
      return json({ error: accountError.message }, 500);
    }

    const { error } = await supabase
      .from('envelope_submissions')
      .update({
        payment_status: 'paid',
        payment_provider: 'hotmart',
        payment_id: transaction
      })
      .eq('customer_email', normalizedEmail);

    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Erro ao processar webhook.' }, 500);
  }
};