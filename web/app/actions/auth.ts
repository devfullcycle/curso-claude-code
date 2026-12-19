"use server";

import { redirect } from "next/navigation";
import { getApi } from "@/lib/api";
import { clearToken, setToken } from "@/lib/session";

export type AuthFormState = { error?: string } | undefined;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Error bodies are not in the OpenAPI document, so read Nest's `message` defensively. */
function errorMessage(body: unknown, fallback: string): string {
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
  const api = await getApi();
  const { data, error } = await api.POST("/auth/login", {
    body: { email, password },
  });
  if (!data) return errorMessage(error, "Could not sign in.");
  await setToken(data.accessToken);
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
  const api = await getApi();
  const registered = await api.POST("/auth/register", {
    body: { name: field(formData, "name"), email, password },
  });
  if (!registered.data) {
    return {
      error: errorMessage(registered.error, "Could not create the account."),
    };
  }

  const error = await startSession(email, password);
  if (error) return { error };
  redirect("/");
}

export async function logout(): Promise<void> {
  await clearToken();
  redirect("/login");
}
