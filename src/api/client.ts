import { env } from "@/config/env"

// ─── Base Fetch Wrapper ───────────────────────────────────────────────────────

export async function request<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${env.API_URL}${path}`, {
    credentials: "include", // Always send cookies for session auth
    headers: {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    },
    ...options,
  })

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string; code?: string } & Record<string, unknown>
    throw new ApiError(err.error ?? `Request failed: ${res.status}`, res.status, err.code, err)
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T
  return res.json() as Promise<T>
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    /** Machine-readable error code from the server (for example "invalid_code"), when it sent one. */
    public code?: string,
    /** The whole error body, for extra fields such as `attemptsLeft`. */
    public data?: Record<string, unknown>
  ) {
    super(message)
    this.name = "ApiError"
  }
}
