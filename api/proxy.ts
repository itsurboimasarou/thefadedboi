import { SERVER_ORIGIN, SERVER_PATHS } from "../lib/configs/server.config";

export const config = {
  runtime: "edge",
};

const HOP_BY_HOP = [
  "host",
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "x-site-proxy-secret",
  "x-site-client-ip",
  "x-site-fetch-site",
  "x-site-fetch-dest",
];

function jsonError(status: number, error: string): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function isAllowedProxyPath(p: string): boolean {
  if (!p || !p.startsWith("/") || p.startsWith("//") || p.includes("..") || p.includes("\\")) return false;
  if (p === "/api/proxy" || p.startsWith("/api/proxy/")) return false;
  return SERVER_PATHS.some((prefix) => p === prefix || p.startsWith(`${prefix}/`));
}

export default async function handler(req: Request): Promise<Response> {
  const incoming = new URL(req.url);
  const rawPath = incoming.searchParams.get("__p") ?? "";
  if (!isAllowedProxyPath(rawPath)) {
    return jsonError(404, "not_found");
  }

  const secret = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.SITE_PROXY_SECRET?.trim();
  if (!secret) {
    return jsonError(503, "proxy_unconfigured");
  }

  const params = new URLSearchParams(incoming.searchParams);
  params.delete("__p");
  const target = new URL(rawPath, SERVER_ORIGIN);
  const qs = params.toString();
  if (qs) target.search = qs;

  const headers = new Headers(req.headers);
  for (const h of HOP_BY_HOP) headers.delete(h);
  headers.set("x-site-proxy-secret", secret);

  const clientIp =
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim();
  if (clientIp) headers.set("x-site-client-ip", clientIp);

  const fetchSite = req.headers.get("sec-fetch-site")?.trim();
  const fetchDest = req.headers.get("sec-fetch-dest")?.trim();
  if (fetchSite) headers.set("x-site-fetch-site", fetchSite);
  if (fetchDest) headers.set("x-site-fetch-dest", fetchDest);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  if (!hasBody) headers.delete("content-length");

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), {
      method: req.method,
      headers,
      body: hasBody ? req.body : undefined,
      redirect: "manual",
    });
  } catch {
    return jsonError(502, "upstream_unreachable");
  }

  const resHeaders = new Headers(upstream.headers);
  resHeaders.delete("transfer-encoding");
  resHeaders.delete("connection");
  if (resHeaders.has("content-encoding")) {
    resHeaders.delete("content-encoding");
    resHeaders.delete("content-length");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: resHeaders,
  });
}
