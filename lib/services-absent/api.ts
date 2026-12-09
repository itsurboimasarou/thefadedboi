import { Hono } from "hono";

export interface ApiAppOptions {
  publicRoot?: string;
}

export function createApiApp(_options: ApiAppOptions = {}): Hono {
  const app = new Hono();
  app.get("/api/health", (c) => c.json({ ok: true, runtime: "hono", source: "services-absent" }));
  app.all("/api/*", (c) => c.json({ error: "services_unavailable" }, 503));
  return app;
}

export const app = createApiApp();
export default app;
