import type { AuthResponse, AuthenticatedUser } from "./types.mjs";

const authTokenKey = "stircrazy.authToken";

function getApiBase(): string {
  const configuredApiBase = import.meta.env.PUBLIC_API_BASE?.trim();
  if (!configuredApiBase) {
    throw new Error("PUBLIC_API_BASE must be set in the frontend environment.");
  }
  return configuredApiBase.replace(/\/+$/, "");
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(payload: unknown, status: number): string {
  if (
    isRecord(payload) &&
    isRecord(payload.error) &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message;
  }
  return `Request failed with status ${status}.`;
}

async function request(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${getApiBase()}${path}`, { ...init, headers });
  if (!response.ok) {
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    throw new ApiError(getErrorMessage(payload, response.status), response.status);
  }
  return response;
}

function parseAuthResponse(payload: unknown): AuthResponse {
  if (
    !isRecord(payload) ||
    typeof payload.token !== "string" ||
    payload.tokenType !== "Bearer" ||
    typeof payload.expiresAt !== "string" ||
    !isRecord(payload.user) ||
    typeof payload.user._id !== "string" ||
    typeof payload.user.username !== "string" ||
    typeof payload.user.email !== "string"
  ) {
    throw new Error("The authentication response was not in the expected format.");
  }
  return {
    token: payload.token,
    tokenType: "Bearer",
    expiresAt: payload.expiresAt,
    user: {
      _id: payload.user._id,
      username: payload.user.username,
      email: payload.user.email,
    },
  };
}

async function authenticate(
  path: "/auth/login" | "/auth/register",
  credentials: Record<string, string>,
): Promise<AuthResponse> {
  const response = await request(path, {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  const payload: unknown = await response.json();
  const authResponse = parseAuthResponse(payload);
  window.sessionStorage.setItem(authTokenKey, authResponse.token);
  return authResponse;
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return authenticate("/auth/login", { email, password });
}

export function register(
  username: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  return authenticate("/auth/register", { username, email, password });
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const token = window.sessionStorage.getItem(authTokenKey);
  if (!token) {
    return null;
  }

  try {
    const response = await request("/auth/me", {}, token);
    const payload: unknown = await response.json();
    if (
      !isRecord(payload) ||
      typeof payload.userId !== "string" ||
      typeof payload.username !== "string"
    ) {
      throw new Error("The current-user response was not in the expected format.");
    }
    return { userId: payload.userId, username: payload.username };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      window.sessionStorage.removeItem(authTokenKey);
      return null;
    }
    throw error;
  }
}

export async function logout(): Promise<void> {
  const token = window.sessionStorage.getItem(authTokenKey);
  if (!token) {
    return;
  }

  await request("/auth/logout", { method: "POST" }, token);
  window.sessionStorage.removeItem(authTokenKey);
}


export function apiRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const token = window.sessionStorage.getItem(authTokenKey) ?? undefined;
  return request(path, init, token);
}