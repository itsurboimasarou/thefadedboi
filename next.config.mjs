/** @type {import("next").NextConfig} */
const nextConfig = {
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
  async redirects() {
    return [{ source: "/contacts", destination: "/about", permanent: true }];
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