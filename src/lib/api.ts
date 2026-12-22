/**
 * fetch() wrapper for the app's own JSON API. Throws an Error carrying the
 * server's message so pages can show it to the user.
 */
export async function apiFetch<T>(url: string, options?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: options?.method ?? "GET",
      ...(options?.body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options.body),
      }),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) throw new Error("Your session has expired. Please log in again.");
    throw new Error(data?.error || `Request failed (${res.status})`);
  }

  return data as T;
}

export function getErrorMessage(err: unknown): string {
  return err instanceof Error && err.message ? err.message : "Something went wrong";
}
