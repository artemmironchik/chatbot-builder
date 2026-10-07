import type { NextConfig } from "next";

/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./env";

const isDev =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_ENV === "LOCAL";
// CSP hardening upgrade paths for consumers (template ships permissive defaults
// because hardening is consumer-specific):
//
//   Option B — experimental SRI (preferred when adopting): set
//     `experimental.sri.algorithm: 'sha256'` below and drop 'unsafe-inline' from
//     script-src. Keeps cacheComponents/PPR. App Router only. Experimental flag.
//
//   Option C — per-request nonce via proxy.ts: strict CSP, but DISABLES PPR and
//     forces every page dynamic (await connection() per page). Nonce path is
//     incompatible with cacheComponents. Reserve for apps with strict-CSP
//     compliance needs. See:
//     node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
//
// INTENTIONAL TEMPLATE DEFAULT: the directives below use broad wildcards
// (`img-src ... https:`, `connect-src ... https: wss:`, `media-src ... https:`)
// because this repo is a starter template — consumers' image CDNs, analytics
// endpoints, websocket backends, and media hosts vary per project, and a
// stricter default would break first-run for most adopters.
//
// Consumers SHOULD tighten before shipping to production. Directives that
// need attention:
//   - img-src     → restrict to your image CDN(s) / asset domains
//   - connect-src → restrict to your API + websocket origins
//   - media-src   → restrict to your video/audio host(s)
//   - frame-src   → currently allows vercel.live (preview comments); drop if unused
const CSP_HEADER = `default-src 'self'; script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.vercel.com https://vercel.live; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:${isDev ? " http://localhost:*" : ""}; media-src 'self' https:; frame-src 'self' https://vercel.live; connect-src 'self' https: wss:${isDev ? " http://localhost:*" : ""};`;

const nextConfig: NextConfig = {
  // ============ Dev Experience ============
  cacheComponents: true,
  cacheLife: {
    reference: {
      expire: 604_800,
      revalidate: 86_400,
      stale: 3600,
    },
  },
  devIndicators: false,

  // ============ Experimental Features ============
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "date-fns",
      "@base-ui/react",
      "zod",
      "@tanstack/react-table",
      "@tanstack/react-virtual",
    ],
    taint: true,
    turbopackFileSystemCacheForDev: true,
  },

  // ============ Security & Cache Headers ============
  headers: async () => [
    {
      headers: [
        // Security headers
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-XSS-Protection", value: "1; mode=block" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: CSP_HEADER },
        // HSTS — skipped in dev so localhost over http is not pinned to https
        ...(isDev
          ? []
          : [
              {
                key: "Strict-Transport-Security",
                value: "max-age=63072000; includeSubDomains; preload",
              },
            ]),
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
        },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        // Cross-Origin-Embedder-Policy intentionally omitted — even
        // `credentialless` can break cross-origin embeds (e.g. vercel.live
        // preview-comments). Consumers needing crossOriginIsolated should
        // opt in and audit their embeds.
        // DNS prefetch for performance
        { key: "X-DNS-Prefetch-Control", value: "on" },
        // Default cache for dynamic content
        { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
      ],
      source: "/:path*",
    },
    // Cache immutable static assets (Next.js hashed files)
    {
      has: [
        {
          key: "_next",
          type: "query",
        },
      ],
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
      source: "/([^/]+\\.)+(js|css|woff|woff2|png|jpg|jpeg|webp|avif|svg|ico)$",
    },
  ],

  // ============ Image Optimization ============
  images: {
    contentDispositionType: "attachment",
    contentSecurityPolicy: `default-src 'self'; script-src 'none'; sandbox;`,
    dangerouslyAllowLocalIP: isDev,
    dangerouslyAllowSVG: false,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    formats: ["image/avif", "image/webp"],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31_536_000, // 1 year for immutable hashed images
    remotePatterns: [],
  },
  pageExtensions: ["ts", "tsx"],
  productionBrowserSourceMaps: false,
  reactCompiler: true,

  // ============ React & Strict Mode ============
  reactStrictMode: true,

  // ============ Server External Packages ============
  // Prevent Prisma query engine (~20MB) from being bundled into every serverless function
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/engines",
    "@prisma/client-runtime-utils",
    "@prisma/driver-adapter-utils",
    "@prisma/adapter-pg",
    "prisma",
  ],

  // ============ Routing ============
  skipTrailingSlashRedirect: true,

  // ============ Turbopack (Default in N16) ============
  turbopack: {
    // Dev-only: debug IDs embed source-tree paths into bundle output, which
    // would leak repo layout if shipped to production.
    debugIds: isDev,
    rules: {
      "*.svg": {
        as: "*.js",
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              icon: true,
            },
          },
        ],
      },
    },
  },
  // ============ Build & Performance ============
  // Separate typecheck from build for faster Vercel deploys (linting → GitHub CI)
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
