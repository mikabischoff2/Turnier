import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

export const SIZES = [6, 6, 5];
export const GAMES = [9, 9, 10];
const DOWN = { f0:['f4','f6','f7'], f1:['f4','f6','f7'], f2:['f5','f6','f7'], f3:['f5','f6','f7'], f4:['f6','f7'], f5:['f6','f7'] };

export const empty = () => ({ version: 0, scores: {}, names: {} });
export function idOk(id) {
  if (typeof id !== 'string') return false;
  if (/^f[0-7]$/.test(id)) return true;
  const m = /^g([0-2])-(\d)$/.exec(id);
  return !!m && +m[2] < GAMES[+m[1]];
}
const num = x => x === null || (Number.isInteger(x) && x >= 0 && x <= 21);
const scoreOk = s => Array.isArray(s) && s.length === 2 && s.every(num);
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);

function cleanNames(o) {
  const out = {};
  if (!isObj(o)) return out;
  for (const [k, v] of Object.entries(o)) {
    const m = /^([0-2])-(\d)$/.exec(k);
    if (m && +m[2] < SIZES[+m[1]] && typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, 40);
  }
  return out;
}

/** Wendet eine Änderung an und gibt den neuen Stand zurück; wirft bei ungültiger Eingabe. */
export function apply(state, op) {
  const next = { version: state.version + 1, scores: { ...state.scores }, names: { ...state.names } };
  if (op?.type === 'score') {
    if (!idOk(op.id) || !scoreOk(op.score)) throw new Error('Ungültiges Ergebnis');
    if (op.score.every(x => x === null)) delete next.scores[op.id]; else next.scores[op.id] = op.score;
    const drop = op.id[0] === 'g' ? Object.keys(next.scores).filter(k => k[0] === 'f') : DOWN[op.id] || [];
    for (const k of drop) delete next.scores[k];
  } else if (op?.type === 'names') {
    next.names = cleanNames(op.names);
  } else if (op?.type === 'reset') {
    next.scores = {};
  } else if (op?.type === 'import') {
    if (!isObj(op.scores)) throw new Error('Ungültige Datei');
    next.scores = Object.fromEntries(Object.entries(op.scores).filter(([k, v]) => idOk(k) && scoreOk(v)));
    if (op.names) next.names = cleanNames(op.names);
  } else throw new Error('Unbekannte Aktion');
  return next;
}

const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const sign = (exp, secret) => createHmac('sha256', secret).update('admin.' + exp).digest('hex');
export const checkPassword = (pw, secret) => !!secret && typeof pw === 'string' && same(pw, secret);
export function makeToken(secret, now = Date.now()) { const exp = now + 12 * 3600e3; return exp + '.' + sign(exp, secret); }
export function checkToken(token, secret, now = Date.now()) {
  if (!secret || typeof token !== 'string') return false;
  const [exp, sig] = token.split('.');
  return Number(exp) > now && !!sig && same(sig, sign(exp, secret));
}
