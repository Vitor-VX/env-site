import type { RequestHandler } from '@sveltejs/kit';
import { AUTOMATE_WEBHOOK_URL } from '$env/static/private';

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => null);

  if (!body) {
    return new Response(JSON.stringify({ error: 'Body inválido.' }), {
      status: 400,
      headers: { 'content-type': 'application/json' }
    });
  }

  if (!AUTOMATE_WEBHOOK_URL) {
    return new Response(JSON.stringify({ error: 'Webhook do Automate não configurado.' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }

  try {
    const response = await fetch(AUTOMATE_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(body)
    });

    const text = await response.text();

    return new Response(text || JSON.stringify({ ok: true }), {
      status: response.ok ? 200 : response.status,
      headers: { 'content-type': 'application/json' }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Erro ao enviar para o Automate.'
      }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
};
