import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession, COOKIE } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!username || !password) {
    return NextResponse.json({ error: "Kullanıcı adı ve şifre gerekli" }, { status: 400 });
  }

  const rows = await sql`
    select id, username, name, password_hash
    from users where username = ${username} limit 1
  `;
  const user = rows[0];
  const ok = user && (await verifyPassword(password, user.password_hash));

  if (!ok) {
    return NextResponse.json({ error: "Kullanıcı adı veya şifre hatalı" }, { status: 401 });
  }

  const token = await createSession({ uid: user.id, username: user.username, name: user.name });
  const res = NextResponse.json({ ok: true, user: { username: user.username, name: user.name } });
  res.cookies.set(COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
