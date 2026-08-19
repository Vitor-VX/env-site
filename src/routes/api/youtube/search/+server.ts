import type { RequestHandler } from '@sveltejs/kit';
import { YOUTUBE_API_KEY } from '$env/static/private';


export const GET: RequestHandler = async ({ url }) => {
  const query = url.searchParams.get('q')?.trim();

  if (!query) {
    return new Response(JSON.stringify({ error: 'Parâmetro q é obrigatório.' }), {
      status: 400,
      headers: { 'content-type': 'application/json' }
    });
  }

  if (!YOUTUBE_API_KEY) {
    return new Response(JSON.stringify({ error: 'API key do YouTube não configurada.' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }

  try {
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('maxResults', '5');
    searchUrl.searchParams.set('videoEmbeddable', 'true');
    searchUrl.searchParams.set('q', `${query} official audio`);
    searchUrl.searchParams.set('key', YOUTUBE_API_KEY);

    const response = await fetch(searchUrl.toString());
    const data = await response.json();

    if (!response.ok || data.error) {
      return new Response(
        JSON.stringify({
          error: data?.error?.message || 'Erro ao buscar músicas no YouTube.'
        }),
        { status: response.status || 500, headers: { 'content-type': 'application/json' } }
      );
    }

    const items = (data.items || []).map((item: any) => ({
      id: item.id?.videoId || '',
      title: item.snippet?.title || 'Música sem título',
      channel: item.snippet?.channelTitle || 'YouTube',
      thumbnail: item.snippet?.thumbnails?.medium?.url || '',
      url: `https://www.youtube.com/watch?v=${item.id?.videoId}`
    }));

    return new Response(JSON.stringify({ items }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Erro inesperado na busca do YouTube.'
      }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
};
