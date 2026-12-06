"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { clearToken, setToken } from "@/lib/session";

export type AuthFormState = { error?: string } | undefined;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function errorMessage(res: Response, fallback: string): Promise<string> {
  const body: unknown = await res.json().catch(() => null);
  const message =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message: unknown }).message
      : null;
  if (Array.isArray(message)) return message.join(". ");
  return typeof message === "string" ? message : fallback;
}

async function startSession(
  email: string,
  password: string,
): Promise<string | null> {
  const res = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) return await errorMessage(res, "Could not sign in.");
  const { accessToken } = (await res.json()) as { accessToken: string };
  await setToken(accessToken);
  return null;
}

export async function login(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const error = await startSession(
    field(formData, "email"),
    field(formData, "password"),
  );
  if (error) return { error };
  redirect("/");
}

export async function signup(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = field(formData, "email");
  const password = field(formData, "password");
  const res = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: field(formData, "name"), email, password }),
  });
  if (!res.ok)
    return { error: await errorMessage(res, "Could not create the account.") };

  const error = await startSession(email, password);
  if (error) return { error };
  redirect("/");
}

export async function logout(): Promise<void> {
  await clearToken();
  redirect("/login");
}
