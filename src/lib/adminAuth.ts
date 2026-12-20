const enc = new TextEncoder();
export const COOKIE = 'hd_admin';
async function key(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
export async function signSession(email: string, secret: string, ttlHours = 12) {
  const exp = Date.now() + ttlHours * 3600_000;
  const payload = `${encodeURIComponent(email)}.${exp}`;
  const sig = hex(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(payload)));
  return `${payload}.${sig}`;
}
export async function verifySession(token: string | undefined, secret: string | undefined) {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [email, exp, sig] = parts;
  if (Number(exp) < Date.now()) return null;
  const expect = hex(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(`${email}.${exp}`)));
  if (expect.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expect.charCodeAt(i);
  return diff === 0 ? decodeURIComponent(email) : null;
}
