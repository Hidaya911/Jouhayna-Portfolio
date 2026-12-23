/**
 * Signs and verifies the admin session token (a JWT in an httpOnly cookie).
 * Used by both the proxy and server code, so it must not import `server-only`
 * or touch the database.
 */
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;
/** Handled by the proxy: clears the cookie, then goes to the login page. */
export const SESSION_EXPIRED_PATH = "/admin/session-expired";

const ISSUER = "jouhayna";
const AUDIENCE = "jouhayna-admin";

export type SessionPayload = { sub: string; iat: number; exp: number };

let cachedKey: Uint8Array | undefined;
function secretKey(): Uint8Array {
  if (cachedKey) return cachedKey;
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters. See .env.example.");
  }
  cachedKey = new TextEncoder().encode(secret);
  return cachedKey;
}

export function signSession(adminId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(adminId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
}

/** Returns the payload of a valid, unexpired token, or null. */
export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (typeof payload.sub !== "string" || typeof payload.iat !== "number" || typeof payload.exp !== "number") {
      return null;
    }
    return { sub: payload.sub, iat: payload.iat, exp: payload.exp };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
} as const;

/** Deleting a `__Host-` cookie needs the same Secure and Path attributes it was set with. */
export const expiredCookieOptions = { ...sessionCookieOptions, maxAge: 0 } as const;
