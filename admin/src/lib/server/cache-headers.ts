/**
 * Returns CDN cache headers for anonymous public CMS reads, while guaranteeing
 * authenticated admin dashboard requests always receive fresh uncached data.
 */
export function getPublicCmsCacheHeaders(
  req?: Request,
  sMaxAge = 60,
  staleWhileRevalidate = 300
): Record<string, string> {
  const cookie = req?.headers.get("cookie") || "";
  const cacheControl = req?.headers.get("cache-control") || "";
  const isAdminRequest =
    cookie.includes("admin_token=") ||
    cacheControl.includes("no-cache") ||
    Boolean(req?.headers.get("x-admin-request"));

  if (isAdminRequest) {
    return {
      "Cache-Control": "private, no-store",
      Vary: "Cookie, Origin",
    };
  }

  return {
    "Cache-Control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${staleWhileRevalidate}`,
    Vary: "Cookie, Origin",
  };
}
