import { SignJWT, jwtVerify } from "jose";

// Bu dosya hem middleware (edge) hem route handler (node) tarafından import edilir.
// Sadece jose kullanır — edge uyumlu. bcrypt buraya GİRMEZ (lib/password.js'de).

export const COOKIE = "vakit_session";

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET tanımlı değil");
  return new TextEncoder().encode(secret);
}

export async function createSession(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(key());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload;
  } catch {
    return null;
  }
}
