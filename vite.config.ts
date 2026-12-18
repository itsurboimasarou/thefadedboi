import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import preact from "@preact/preset-vite";
import { SERVER_ORIGIN, SERVER_PATHS } from "./lib/configs/server.config.ts";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function pkgVersion(pkg: string): string {
  try {
    const raw = JSON.parse(readFileSync(path.join(rootDir, "node_modules", pkg, "package.json"), "utf8")) as {
      version?: string;
    };
    return raw.version ?? "";
  } catch {
    return "";
  }
}

const appStack = [
  ["Vite", pkgVersion("vite")],
  ["Preact", pkgVersion("preact")],
  ["Hono", pkgVersion("hono")],
]
  .map(([name, ver]) => (ver ? `${name} ${ver}` : name))
  .join(" · ");
const LOGO_EXTS = new Set([".png", ".webp", ".gif", ".svg", ".jpg", ".jpeg"]);
const LOGO_EXCLUDED = new Set(["logo-dark", "logo-light"]);
const logoFiles = (() => {
  try {
    return readdirSync(path.join(rootDir, "public", "logos"))
      .filter((f) => LOGO_EXTS.has(path.extname(f).toLowerCase()) && !LOGO_EXCLUDED.has(path.parse(f).name) && !/\s/.test(f))
      .sort();
  } catch {
    return [] as string[];
  }
})();

function assertServerRewrites() {
  const config = JSON.parse(readFileSync(path.join(rootDir, "vercel.json"), "utf8")) as {
    rewrites?: { source?: string; destination?: string }[];
  };
  const rewrites = config.rewrites ?? [];
  const external = rewrites.filter((r) => /^[a-z][a-z0-9+.-]*:/i.test(r.destination ?? "") || (r.destination ?? "").startsWith("//"));
  const problems = [
    ...external
      .filter((r) => !(r.destination ?? "").startsWith(`${SERVER_ORIGIN}/`))
      .map((r) => `"${r.source}" goes to ${r.destination}`),
    ...SERVER_PATHS.filter(
      (p) => !rewrites.some((r) => r.source === `${p}/:match*` && r.destination === `/api/proxy?__p=${p}/:match*`)
    ).map((p) => `${p}/* is not sent through /api/proxy`),
  ];
  if (problems.length) {
    throw new Error(`vercel.json must route server paths through /api/proxy to ${SERVER_ORIGIN} only:\n  - ${problems.join("\n  - ")}`);
  }
}

function serverProxy(origin: string, secret?: string) {
  const headers = secret ? { "x-site-proxy-secret": secret } : undefined;
  return Object.fromEntries(
    SERVER_PATHS.map((p) => [p, { target: origin, changeOrigin: true, xfwd: true, ...(headers ? { headers } : {}) }])
  );
}

const sharedAliases = [{ find: /^@\//, replacement: `${rootDir.replace(/\\/g, "/")}/` }];

function bootHtmlPlugin(): Plugin {
  let devServer: ViteDevServer | null = null;
  let cachedScripts: { themeInit: string; xmasInit: string } | null = null;

  async function loadBootScripts() {
    if (devServer) {
      const mod = await devServer.ssrLoadModule("/lib/bootScript.ts");
      return { themeInit: mod.themeInit as string, xmasInit: mod.xmasInit as string };
    }
    if (cachedScripts) return cachedScripts;
    const loader = await createServer({
      configFile: false,
      root: rootDir,
      appType: "custom",
      logLevel: "silent",
      server: { middlewareMode: true },
      optimizeDeps: { noDiscovery: true },
      plugins: [preact()],
      resolve: { alias: sharedAliases },
    });
    try {
      const mod = await loader.ssrLoadModule("/lib/bootScript.ts");
      cachedScripts = { themeInit: mod.themeInit as string, xmasInit: mod.xmasInit as string };
      return cachedScripts;
    } finally {
      await loader.close();
    }
  }

  return {
    name: "inject-boot-scripts",
    configureServer(server) {
      devServer = server;
    },
    async transformIndexHtml(html) {
      const { themeInit, xmasInit } = await loadBootScripts();
      return html.replace(
        "<!--BOOT_SCRIPTS-->",
        `<script>${themeInit}</script>\n    <script>${xmasInit}</script>`
      );
    },
  };
}

export default defineConfig(({ command, mode }) => {
  if (command === "build" && mode === "production") assertServerRewrites();
  const env = loadEnv(mode, rootDir, "");
  for (const [k, v] of Object.entries(env)) {
    if (process.env[k] === undefined) process.env[k] = v;
  }
  const apiOrigin = (process.env.API_ORIGIN || "http://127.0.0.1:4000").replace(/\/+$/, "");
  const proxySecret = process.env.SITE_PROXY_SECRET?.trim();

  return {
    plugins: [preact(), bootHtmlPlugin()],
    envPrefix: ["VITE_", "NEXT_PUBLIC_"],
    resolve: {
      alias: sharedAliases,
    },
    oxc: {
      jsx: {
        runtime: "automatic",
        importSource: "preact",
      },
    },
    optimizeDeps: {
      include: ["preact", "preact/compat", "preact/hooks", "preact/jsx-runtime", "preact/jsx-dev-runtime"],
      rolldownOptions: {
        transform: {
          jsx: {
            runtime: "automatic",
            importSource: "preact",
          },
        },
      },
    },
    define: {
      __APP_STACK__: JSON.stringify(appStack),
      __LOGO_FILES__: JSON.stringify(logoFiles),
      "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
    },
    server: {
      port: 3000,
      proxy: serverProxy(apiOrigin, proxySecret),
    },
    preview: {
      port: 3000,
      proxy: serverProxy(apiOrigin, proxySecret),
    },
    build: {
      outDir: "dist",
      target: "es2020",
      rolldownOptions: {
        output: {
          ...(mode === "production"
            ? {
                minify: {
                  compress: {
                    dropConsole: true,
                    dropDebugger: true,
                  },
                },
              }
            : {}),
          codeSplitting: {
            groups: [
              {
                name: "preact",
                test: /node_modules[\\/]preact/,
              },
            ],
          },
        },
      },
    },
  };
});
