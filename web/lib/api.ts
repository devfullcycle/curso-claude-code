import "server-only";
import { io } from "next/cache";
import createClient from "openapi-fetch";
import type { components, paths } from "@/lib/api-schema";
import { getToken } from "@/lib/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/**
 * Typed client for the Nest API, generated from api/openapi.json, carrying the
 * session token if any. Every call is a live request: `io()` keeps it out of
 * prerendering (the request path reads the clock, which Cache Components
 * rejects when params and cookies are already known during validation).
 * Regenerate the types with `npm -w api run openapi:export && npm -w web run api:types`.
 */
export async function getApi() {
  const token = await getToken();
  await io();
  return createClient<paths>({
    baseUrl: API_URL,
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export type CurrentUser = components["schemas"]["AuthUserResponseDto"];

/** Returns the logged-in user, or null when the token is missing or invalid. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const api = await getApi();
  const { data } = await api.GET("/auth/me");
  return data ?? null;
}
