import path from "path";

export const ALLOWED_DOCUMENT_HOSTS = [
  "res.cloudinary.com",
  "api.cloudinary.com",
  "okobiz.com",
  "bizpos.okobiz.com",
  "bizpharma-api.okobiz.com",
  "restobiz-api.okobiz.com",
  "okobizadmin.vercel.app",
];

export const ALLOWED_DOCUMENT_CONTENT_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/octet-stream",
];

export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024; // 25 MB

function isPrivateOrLoopbackHost(host: string): boolean {
  const normalized = host.toLowerCase().replace(/^\[|\]$/g, "");
  return (
    normalized === "localhost" ||
    normalized === "0.0.0.0" ||
    normalized === "::1" ||
    normalized.startsWith("127.") ||
    normalized.startsWith("10.") ||
    normalized.startsWith("192.168.") ||
    normalized.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(normalized) ||
    normalized.includes(":")
  );
}

export function isAllowedRemoteUrl(
  rawUrl: string,
  allowedHosts: string[] = ALLOWED_DOCUMENT_HOSTS
): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (isPrivateOrLoopbackHost(host)) return null;
    const isAllowed = allowedHosts.some((h) => host === h || host.endsWith(`.${h}`));
    return isAllowed ? parsed : null;
  } catch {
    return null;
  }
}

export function sanitizePdfFilename(rawName: string, defaultName = "okobiz_official_credentials.pdf"): string {
  const base = path.basename(rawName.replace(/\\/g, "/"));
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "");
  if (!cleaned) return defaultName;
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export function resolveSafeLocalPath(baseDir: string, filename: string): string | null {
  const safeName = sanitizePdfFilename(filename);
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, safeName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolvedTarget;
}

export function isAllowedContentType(contentType: string | null): boolean {
  if (!contentType) return true;
  const mime = contentType.split(";")[0].trim().toLowerCase();
  return ALLOWED_DOCUMENT_CONTENT_TYPES.includes(mime);
}

export async function readResponseWithLimit(
  response: Response,
  maxBytes: number = MAX_DOCUMENT_BYTES
): Promise<ArrayBuffer> {
  const contentLength = Number(response.headers.get("content-length") || 0);
  if (contentLength > maxBytes) {
    throw new Error("Document exceeds maximum allowed size.");
  }

  if (!response.body) {
    const buf = await response.arrayBuffer();
    if (buf.byteLength > maxBytes) {
      throw new Error("Document exceeds maximum allowed size.");
    }
    return buf;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("Document exceeds maximum allowed size.");
      }
      chunks.push(value);
    }
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged.buffer;
}

export async function fetchWithValidatedRedirects(
  initialUrl: string,
  allowedHosts: string[] = ALLOWED_DOCUMENT_HOSTS,
  options: { timeoutMs?: number; maxRedirects?: number } = {}
): Promise<Response> {
  let currentUrl = initialUrl;
  const maxRedirects = options.maxRedirects ?? 3;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const response = await fetch(currentUrl, {
      redirect: "manual",
      signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === maxRedirects) {
        throw new Error("Blocked or excessive redirect while fetching document.");
      }
      const nextUrl = new URL(location, currentUrl).toString();
      const validated = isAllowedRemoteUrl(nextUrl, allowedHosts);
      if (!validated) {
        throw new Error("Redirect target host is not allowlisted.");
      }
      currentUrl = validated.toString();
      continue;
    }

    return response;
  }

  throw new Error("Exceeded maximum redirect hops.");
}
