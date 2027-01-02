/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const isVercel = Boolean(process.env.VERCEL);
const localHttp = isVercel ? "" : " http://localhost:* http://127.0.0.1:*";
const localWs = isVercel ? "" : " ws://localhost:* ws://127.0.0.1:*";

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  `img-src 'self' data: blob: https:${localHttp}`,
  `media-src 'self' blob: https:${localHttp}`,
  `connect-src 'self' https: wss:${localHttp}${localWs}`,
  `frame-src 'self' blob: https:${localHttp}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: cspHeader },
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "okobiz.com" },
      { protocol: "https", hostname: "**.okobiz.com" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    const rawAdminUrl =
      process.env.NEXT_PUBLIC_ADMIN_URL ||
      (process.env.VERCEL || process.env.NODE_ENV === "production"
        ? "https://okobizadmin.vercel.app"
        : "http://localhost:3001");
    const adminUrl = rawAdminUrl.replace(/\/+$/, "");
    return [
      {
        source: "/api/:path*",
        destination: `${adminUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
