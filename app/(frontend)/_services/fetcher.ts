const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export type CacheTag =
  | "places"
  | "place"
  | "reviews"
  | "favorites"
  | "admin-users"
  | "admin-places"
  | "admin-reports"
  | "admin-audit"
  | "admin-stats"
  | "my-places";

export interface FetchOptions {
  revalidate?: number | false;
  tags?: CacheTag[];
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
}

const buildUrl = (
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
) => {
  const url = new URL(`${BASE}/api${path}`, BASE || "http://localhost");
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v === undefined || v === null || v === "") return;
      url.searchParams.set(k, String(v));
    });
  }
  return BASE ? url.toString() : url.pathname + url.search;
};

export async function serverFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { revalidate = 60, tags, query, headers } = options;
  const url = buildUrl(path, query);

  const res = await fetch(url, {
    next: { revalidate: revalidate === false ? undefined : revalidate, tags },
    headers: { "Content-Type": "application/json", ...(headers || {}) },
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      message = body?.error || body?.message || message;
    } catch {}
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
