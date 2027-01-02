import "server-only";
// Server-only helper for authenticating with and calling the BizPharma Super Admin backend API.
// Supports comma-separated BIZ_PHARMA_API_BASE_URL entries with automatic fallback.
// Never import this module in Client Components.

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

const tokenCacheByBaseUrl = new Map<string, CachedToken>();
const pendingTokenPromises = new Map<string, Promise<string>>();

function getBizPharmaConfig() {
  const rawBaseUrls = (process.env.BIZ_PHARMA_API_BASE_URL || "").trim();
  const baseUrls = rawBaseUrls
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const clientId = (process.env.BIZ_PHARMA_CLIENT_ID || "").trim();
  const clientSecret = (process.env.BIZ_PHARMA_CLIENT_SECRET || "").trim();

  if (baseUrls.length === 0) {
    throw new Error("BIZ_PHARMA_API_BASE_URL is not configured in server environment variables.");
  }
  if (!clientId || !clientSecret) {
    throw new Error(
      "BIZ_PHARMA_CLIENT_ID or BIZ_PHARMA_CLIENT_SECRET is not configured in server environment variables."
    );
  }

  return { baseUrls, clientId, clientSecret };
}

export function clearBizPharmaTokenCache(baseUrl?: string) {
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
    throw new Error(`Unable to connect to BizPharma backend at ${baseUrl} (${reason}).`);
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `BizPharma auth at ${baseUrl} returned non-JSON response (${res.status}): ${text.slice(0, 200)}`
    );
  }

  if (!res.ok) {
    const msg =
      (typeof data.message === "string" && data.message) ||
      (typeof data.error === "string" && data.error) ||
      `Failed to authenticate with BizPharma backend at ${baseUrl} (${res.status})`;
    throw new Error(msg);
  }

  const accessToken =
    (typeof data.access_token === "string" && data.access_token) ||
    (typeof (data.data as Record<string, unknown> | undefined)?.access_token === "string" &&
      ((data.data as Record<string, unknown>).access_token as string)) ||
    "";

  if (!accessToken) {
    throw new Error(`BizPharma /api/auth/app-token at ${baseUrl} did not include access_token.`);
  }

  const expiresInSec = Number(
    data.expires_in ??
      (data.data as Record<string, unknown> | undefined)?.expires_in ??
      3600
  );
  // Cache until ~60 seconds before expires_in
  const refreshBufferSec = 60;
  const ttlMs =
    Math.max(10, (Number.isFinite(expiresInSec) ? expiresInSec : 3600) - refreshBufferSec) * 1000;

  tokenCacheByBaseUrl.set(baseUrl, {
    accessToken,
    expiresAtMs: Date.now() + ttlMs,
  });

  return accessToken;
}

export async function getBizPharmaAccessToken(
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

export interface BizPharmaApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data: T;
  error?: string;
}

export async function bizpharmaFetch<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<BizPharmaApiResult<T>> {
  const { baseUrls, clientId, clientSecret } = getBizPharmaConfig();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const attemptErrors: string[] = [];

  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}${normalizedPath}`;

    const execute = async (token: string) => {
      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${token}`);
      headers.set("Accept", "application/json");
      if (init.body && !headers.has("Content-Type")) {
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
      let token = await getBizPharmaAccessToken(baseUrl, clientId, clientSecret, false);
      let res = await execute(token);

      // If token expired or was revoked early, refresh once and retry on this baseUrl
      if (res.status === 401) {
        clearBizPharmaTokenCache(baseUrl);
        token = await getBizPharmaAccessToken(baseUrl, clientId, clientSecret, true);
        res = await execute(token);
      }

      // If this backend returned 5xx, record and fall back to next URL
      if (res.status >= 500) {
        const bodyPreview = (await res.text()).slice(0, 200);
        attemptErrors.push(`${baseUrl}: HTTP ${res.status}${bodyPreview ? ` (${bodyPreview})` : ""}`);
        continue;
      }

      const rawText = await res.text();
      let parsed: unknown = {};
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { message: rawText };
      }

      if (!res.ok) {
        const errObj = parsed as Record<string, unknown>;
        const errMsg =
          (typeof errObj?.message === "string" && errObj.message) ||
          (typeof errObj?.error === "string" && errObj.error) ||
          `BizPharma API error (${res.status})`;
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

  const combinedError = `All BizPharma backend URLs failed (${attemptErrors.join(" | ")})`;
  return {
    ok: false,
    status: 502,
    data: { message: combinedError } as T,
    error: combinedError,
  };
}

export function buildBizPharmaProxyPayload(result: BizPharmaApiResult) {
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
    message: result.error || "BizPharma API request failed",
    data: result.data,
  };
}
