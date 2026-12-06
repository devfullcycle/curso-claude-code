import "server-only";
import { getToken } from "@/lib/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/** Calls the Nest API from the server, forwarding the session token if any. */
export async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getToken();
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

/** Returns the logged-in user, or null when the token is missing or invalid. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const res = await apiFetch("/auth/me");
  if (!res.ok) return null;
  return (await res.json()) as CurrentUser;
}
