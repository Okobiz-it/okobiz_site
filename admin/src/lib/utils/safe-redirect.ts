/**
 * Ensures redirect targets are safe same-origin relative paths.
 * Blocks protocol-relative URLs (//evil.com), absolute URLs, and backslashes.
 */
export function safeRelativeRedirect(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  // Reject control characters or scheme injection before first slash
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return fallback;
  try {
    const test = new URL(trimmed, "http://localhost");
    if (test.origin !== "http://localhost") return fallback;
    return `${test.pathname}${test.search}${test.hash}`;
  } catch {
    return fallback;
  }
}
