import type { Config } from '@netlify/functions';
import { checkPassword, makeToken } from '../lib/core.mjs';

export default async (req: Request) => {
  const secret = Netlify.env.get('ADMIN_PASSWORD');
  if (!secret) return Response.json({ error: 'ADMIN_PASSWORD ist noch nicht gesetzt' }, { status: 503 });
  const body = await req.json().catch(() => null);
  if (!checkPassword(body?.password, secret)) return Response.json({ error: 'Falsches Passwort' }, { status: 401 });
  return Response.json({ token: makeToken(secret) });
};
export const config: Config = {
  path: '/api/login', method: 'POST',
  rateLimit: { action: 'rate_limit', aggregateBy: 'ip', windowSize: 60, windowLimit: 10 },
};
