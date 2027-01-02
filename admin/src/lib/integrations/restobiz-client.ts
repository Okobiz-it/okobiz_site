import "server-only";
// Server-only helper for authenticating with and calling the Restobiz Super Admin backend API.
// Supports comma-separated RESTOBIZ_API_BASE_URL entries with automatic fallback.
// Never import this module in Client Components.

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

const tokenCacheByBaseUrl = new Map<string, CachedToken>();
const pendingTokenPromises = new Map<string, Promise<string>>();

function getRestobizConfig() {
  const rawBaseUrls = (process.env.RESTOBIZ_API_BASE_URL || "").trim();
  const baseUrls = rawBaseUrls
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const clientId = (process.env.RESTOBIZ_CLIENT_ID || "").trim();
  const clientSecret = (process.env.RESTOBIZ_CLIENT_SECRET || "").trim();

  if (baseUrls.length === 0) {
    throw new Error("RESTOBIZ_API_BASE_URL is not configured in server environment variables.");
  }
  if (!clientId || !clientSecret) {
    throw new Error(
      "RESTOBIZ_CLIENT_ID or RESTOBIZ_CLIENT_SECRET is not configured in server environment variables."
    );
  }

  return { baseUrls, clientId, clientSecret };
}

function summarizeNonJsonBody(status: number, text: string): string {
  const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch?.[1]) {
    return titleMatch[1].trim();
  }
  const preMatch = text.match(/<pre[^>]*>([^<]+)<\/pre>/i);
  if (preMatch?.[1]) {
    return `HTTP ${status}: ${preMatch[1].trim()}`;
  }
  const stripped = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (stripped) {
    return `HTTP ${status}: ${stripped.slice(0, 140)}`;
  }
  return `HTTP ${status}`;
}

export function clearRestobizTokenCache(baseUrl?: string) {
  if (baseUrl) {
    tokenCacheByBaseUrl.delete(baseUrl);
  } else {
    tokenCacheByBaseUrl.clear();
  }
}

async function fetchAppTokenForUrl(
  baseUrl: string,
  clientId: string,
  clientSecret: string
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/auth/app-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-client-id": clientId,
        "x-client-secret": clientSecret,
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Network error";
    throw new Error(`Unable to connect to Restobiz backend at ${baseUrl} (${reason}).`);
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    const summary = summarizeNonJsonBody(res.status, text);
    throw new Error(`Restobiz auth at ${baseUrl} failed (${summary})`);
  }

  if (!res.ok) {
    const msg =
      (typeof data.message === "string" && data.message) ||
      (typeof data.error === "string" && data.error) ||
      `Failed to authenticate with Restobiz backend at ${baseUrl} (${res.status})`;
    throw new Error(msg);
  }

  const nested = data.data as Record<string, unknown> | undefined;
  const accessToken =
    (typeof data.access_token === "string" && data.access_token) ||
    (typeof nested?.access_token === "string" && nested.access_token) ||
    "";

  if (!accessToken) {
    throw new Error(`Restobiz /api/auth/app-token at ${baseUrl} did not include access_token.`);
  }

  const expiresInSec = Number(data.expires_in ?? nested?.expires_in ?? 3600);
  const refreshBufferSec = 60;
  const ttlMs =
    Math.max(10, (Number.isFinite(expiresInSec) ? expiresInSec : 3600) - refreshBufferSec) * 1000;

  tokenCacheByBaseUrl.set(baseUrl, {
    accessToken,
    expiresAtMs: Date.now() + ttlMs,
  });

  return accessToken;
}

export async function getRestobizAccessToken(
  baseUrl: string,
  clientId: string,
  clientSecret: string,
  forceRefresh = false
): Promise<string> {
  const cached = tokenCacheByBaseUrl.get(baseUrl);
  if (!forceRefresh && cached && Date.now() < cached.expiresAtMs) {
    return cached.accessToken;
  }

  const existingPending = pendingTokenPromises.get(baseUrl);
  if (existingPending) {
    return existingPending;
  }

  const promise = fetchAppTokenForUrl(baseUrl, clientId, clientSecret).finally(() => {
    pendingTokenPromises.delete(baseUrl);
  });
  pendingTokenPromises.set(baseUrl, promise);

  return promise;
}

export interface RestobizApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data: T;
  error?: string;
}

export async function restobizFetch<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<RestobizApiResult<T>> {
  const { baseUrls, clientId, clientSecret } = getRestobizConfig();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const attemptErrors: string[] = [];

  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}${normalizedPath}`;

    const execute = async (token: string) => {
      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${token}`);
      headers.set("Accept", "application/json");
      const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
      if (init.body && !isFormData && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      return fetch(url, {
        ...init,
        headers,
        cache: "no-store",
        signal: init.signal ?? AbortSignal.timeout(15000),
      });
    };

    try {
      let token = await getRestobizAccessToken(baseUrl, clientId, clientSecret, false);
      let res = await execute(token);

      if (res.status === 401) {
        clearRestobizTokenCache(baseUrl);
        token = await getRestobizAccessToken(baseUrl, clientId, clientSecret, true);
        res = await execute(token);
      }

      // Fall back on 5xx
      if (res.status >= 500) {
        const bodyPreview = summarizeNonJsonBody(res.status, await res.text());
        attemptErrors.push(`${baseUrl}: ${bodyPreview}`);
        continue;
      }

      const rawText = await res.text();
      let parsed: unknown = {};
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { message: summarizeNonJsonBody(res.status, rawText) };
      }

      if (!res.ok) {
        const errObj = parsed as Record<string, unknown>;
        const errMsg =
          (typeof errObj?.message === "string" && errObj.message) ||
          (typeof errObj?.error === "string" && errObj.error) ||
          `Restobiz API error (${res.status})`;
        return {
          ok: false,
          status: res.status,
          data: parsed as T,
          error: errMsg,
        };
      }

      return {
        ok: true,
        status: res.status,
        data: parsed as T,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      attemptErrors.push(`${baseUrl}: ${msg}`);
      continue;
    }
  }

  const combinedError = `All Restobiz backend URLs failed (${attemptErrors.join(" | ")})`;
  return {
    ok: false,
    status: 502,
    data: { message: combinedError } as T,
    error: combinedError,
  };
}

export function buildRestobizProxyPayload(result: RestobizApiResult) {
  if (result.ok) {
    if (result.data && typeof result.data === "object" && !Array.isArray(result.data)) {
      const obj = result.data as Record<string, unknown>;
      if ("success" in obj) {
        return obj;
      }
    }
    return { success: true, data: result.data };
  }

  return {
    success: false,
    message: result.error || "Restobiz API request failed",
    data: result.data,
  };
}
