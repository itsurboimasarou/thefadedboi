import { existsSync } from "node:fs";

/*
 * The booking service (@thefadedboi/photograph: the Photograph app, its server apps such as /admin, and
 * /api/services) is an optional package. Server apps have no page here: pages/[app].tsx mounts whatever the
 * package serves. The site builds and runs without it: its imports go to lib/services-absent (tsconfig.json
 * does the same for types), the Photograph app is left out, and those routes answer 404.
 */
const photograph = existsSync(new URL("./node_modules/@thefadedboi/photograph/package.json", import.meta.url));
const absent = "./lib/services-absent";
const standIns = photograph
  ? {}
  : {
      "@thefadedboi/photograph": `${absent}/index.tsx`,
      "@thefadedboi/photograph/apps": `${absent}/apps.tsx`,
      "@thefadedboi/photograph/server": `${absent}/server.ts`,
      "@thefadedboi/photograph/styles.css": `${absent}/styles.css`,
    };

/** @type {import("next").NextConfig} */
const nextConfig = {
  env: { PHOTOGRAPH: photograph ? "on" : "" },
  turbopack: { resolveAlias: standIns },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    qualities: [60, 75, 80],

    remotePatterns: [
      { protocol: "https", hostname: "cdn.thefadedboi.me", pathname: "/**" },
    ],

    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/api/thumb" },
    ],
  },
  devIndicators: false,
  transpilePackages: photograph ? ["@thefadedboi/photograph"] : [],
  async redirects() {
    return [{ source: "/contacts", destination: "/about", permanent: true }];
  },
  // Security headers for every page. /__/auth/* (Firebase's sign-in handler) is left frameable: Google
  // sign-in loads it in an iframe, including from localhost when the auth domain is thefadedboi.me.
  // HSTS is already added by Vercel on the live domain.
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    ];
    return [
      { source: "/:path*", headers: common },
      {
        source: "/((?!__/auth/).*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
        ],
      },
    ];
  },
  // Google sign-in on our own domain (NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=thefadedboi.me): serve Firebase's
  // auth handler from /__/auth/*. The project id comes from the environment (.env.local / Vercel env);
  // without it there's no rewrite.
  async rewrites() {
    const id = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!id) return [];
    return [{ source: "/__/auth/:path*", destination: `https://${id}.firebaseapp.com/__/auth/:path*` }];
  },
  experimental: {
    optimizePackageImports: ["@fluentui/react-icons"],
  },
};
export default nextConfig;