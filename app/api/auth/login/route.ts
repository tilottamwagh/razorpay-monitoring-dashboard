import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, validCredentials, sessionCookieName, sessionMaxAge } from '@/lib/auth';
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (typeof body.username !== 'string' || typeof body.password !== 'string' || !validCredentials(body.username, body.password))
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(sessionCookieName, createSessionToken(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: sessionMaxAge });
    return res;
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Login failed.' }, { status: 500 }); }
}
