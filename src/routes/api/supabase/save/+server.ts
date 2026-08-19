import type { RequestHandler } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private';

type EnvelopePayload = {
  hotmart_checkout_id?: string | null;
  plan_id?: string | null;
  plan_name?: string | null;
  title?: string;
  message?: string;
  sender?: string;
  photos?: string[];
  show_timer?: boolean;
  start_date?: string | null;
  has_music?: boolean;
  music_name?: string | null;
  music_url?: string | null;
  customer?: {
    name?: string | null;
    email?: string | null;
    whatsapp?: string | null;
  };
};

function createSlug() {
  return `${crypto.randomUUID().split('-')[0]}-${Date.now().toString(36)}`;
}

export const POST: RequestHandler = async ({ request }) => {
  console.log("===== SAVE ENVELOPE =====");
  console.log("content-type:", request.headers.get("content-type"));
  console.log("content-length:", request.headers.get("content-length"));

  let body: EnvelopePayload | null = null;

  try {
    const raw = await request.text();

    console.log("raw body length:", raw.length);
    console.log("raw body preview:", raw.slice(0, 300));

    if (!raw) {
      return new Response(
        JSON.stringify({
          error: "Body vazio.",
        }),
        {
          status: 400,
          headers: {
            "content-type": "application/json",
          },
        },
      );
    }

    body = JSON.parse(raw);
  } catch (error) {
    console.error("ERRO AO PARSEAR BODY:", error);

    return new Response(
      JSON.stringify({
        error: "Payload inválido.",
        detail:
          error instanceof Error
            ? error.message
            : String(error),
      }),
      {
        status: 400,
        headers: {
          "content-type": "application/json",
        },
      },
    );
  }

  if (!body || typeof body !== "object") {
    return new Response(
      JSON.stringify({
        error: "Payload inválido.",
      }),
      {
        status: 400,
        headers: {
          "content-type": "application/json",
        },
      },
    );
  }
  
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return new Response(JSON.stringify({ error: 'Credenciais do Supabase não configuradas.' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      realtime: {
        transport: ws as unknown as typeof WebSocket
      }
    });

    const submission = {
      customer_name: body.customer?.name ?? null,
      customer_email: body.customer?.email ?? null,
      customer_whatsapp: body.customer?.whatsapp ?? null,
      product_id: body.plan_id ?? null,
      plan: body.plan_name ?? body.hotmart_checkout_id ?? null,
      title: body.title?.trim() ?? '',
      message: body.message?.trim() ?? null,
      sender: body.sender?.trim() ?? null,
      photos: Array.isArray(body.photos) ? body.photos.filter(Boolean) : [],
      show_counter: Boolean(body.show_timer),
      relationship_start_date: body.start_date || null,
      has_music: Boolean(body.has_music),
      music_name: body.music_name ?? null,
      music_url: body.music_url ?? null,
      status: 'pending',
      payment_status: 'pending',
      payment_provider: 'hotmart',
      public_slug: createSlug()
    };

    const { data, error } = await supabase
      .from('envelope_submissions')
      .insert([submission])
      .select('id, public_slug')
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { 'content-type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ ok: true, envelope: data }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Erro inesperado ao salvar no Supabase.'
      }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
};