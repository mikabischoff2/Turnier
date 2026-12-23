import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { apply, checkToken, empty } from '../lib/core.mjs';

export default async (req: Request, context: Context) => {
  // Vorschau-Deploys bekommen einen eigenen Speicher und fassen echte Ergebnisse nicht an.
  const name = context.deploy?.context === 'production' ? 'turnier' : 'turnier-vorschau';
  const store = getStore({ name, consistency: 'strong' });

  if (req.method === 'GET') {
    const state = (await store.get('state', { type: 'json' })) ?? empty();
    return Response.json(state, { headers: {
      'Cache-Control': 'no-cache', 'Netlify-CDN-Cache-Control': 'public, max-age=4',
    } });
  }
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  if (!checkToken(token, Netlify.env.get('ADMIN_PASSWORD')))
    return Response.json({ error: 'Bitte neu anmelden' }, { status: 401 });

  const op = await req.json().catch(() => null);
  for (let i = 0; i < 6; i++) {
    const cur = await store.getWithMetadata('state', { type: 'json' });
    let next;
    try { next = apply(cur?.data ?? empty(), op); }
    catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
    const { modified } = await store.setJSON('state', next, cur ? { onlyIfMatch: cur.etag! } : { onlyIfNew: true });
    if (modified) return Response.json(next);
  }
  return Response.json({ error: 'Gleichzeitige Änderung, bitte erneut versuchen' }, { status: 409 });
};
export const config: Config = { path: '/api/state', method: ['GET', 'POST'] };
