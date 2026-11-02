import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'razorpay_admin_session';
const MAX_AGE_SECONDS = 60 * 60 * 8;
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('SESSION_SECRET must contain at least 32 characters.');
  return value;
}
function sign(value: string) { return createHmac('sha256', secret()).update(value).digest('hex'); }
export function validCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedPass) throw new Error('ADMIN_PASSWORD is not configured.');
  const a = Buffer.from(username); const b = Buffer.from(expectedUser);
  const c = Buffer.from(password); const d = Buffer.from(expectedPass);
  return a.length === b.length && c.length === d.length && timingSafeEqual(a,b) && timingSafeEqual(c,d);
}
export function createSessionToken() {
  const payload = `${Date.now() + MAX_AGE_SECONDS * 1000}`;
  return `${payload}.${sign(payload)}`;
}
export function verifySessionToken(token?: string) {
  if (!token) return false;
  const [expires, signature] = token.split('.');
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(sign(expires)); const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
export async function isAuthenticated() {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE)?.value);
}
export const sessionCookieName = COOKIE;
export const sessionMaxAge = MAX_AGE_SECONDS;
