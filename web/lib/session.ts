import "server-only";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "access_token";
// Keep in sync with ACCESS_TOKEN_TTL in api/src/auth/auth.module.ts (7d).
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function setToken(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearToken(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
