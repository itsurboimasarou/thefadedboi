import type { ServerApp } from "@/lib/functions/useServerApps";

interface Res {
  status(code: number): { json(body: unknown): void };
}

export function createHandler() {
  return function servicesHandler(_req: unknown, res: Res) {
    res.status(404).json({ error: "not_found" });
  };
}

export const adminAllowed = (_req: unknown) => false;

export const serverAppFor = (_req: unknown, _slug?: string | null): { apps: ServerApp[]; app: ServerApp | null } => ({ apps: [], app: null });
