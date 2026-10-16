
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE_NAME = "access_token";
export const ACCESS_HOURS = 24;

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error(
    "JWT_SECRET must be configured with at least 32 characters."
  );
}

const SECRET = new TextEncoder().encode(jwtSecret);

// Create a token linked to one specific payment session.
export async function createAccessToken(sessionId: string) {
  const token = await new SignJWT({
    access: true,
    sessionId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_HOURS}h`)
    .sign(SECRET);

  return token;
}

// Verify the token's signature and expiry.
export async function verifyAccessToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET);

    if (
      payload.access !== true ||
      typeof payload.sessionId !== "string"
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Issue access only for a specific session after payment is confirmed.
export async function setAccessCookie(sessionId: string) {
  const token = await createAccessToken(sessionId);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ACCESS_HOURS * 60 * 60,
    path: "/",
  });
}

// Check whether the browser has a valid access token.
export async function hasAccess(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return false;

  const payload = await verifyAccessToken(token);
  return !!payload;
}
