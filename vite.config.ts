import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import preact from "@preact/preset-vite";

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
const SERVER_PATHS = ["/api", "/__/auth", "/modules", "/server-apps"];

function serverProxy(origin: string) {
    return Object.fromEntries(SERVER_PATHS.map((p) => [p, { target: origin, changeOrigin: false, xfwd: true }]));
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, "");
  for (const [k, v] of Object.entries(env)) {
    if (process.env[k] === undefined) process.env[k] = v;
  }
  const apiOrigin = (process.env.API_ORIGIN || "http://127.0.0.1:4000").replace(/\/+$/, "");

  return {
    plugins: [preact(), bootHtmlPlugin()],
    envPrefix: ["VITE_", "NEXT_PUBLIC_"],
    resolve: {
      alias: sharedAliases,
    },
    esbuild: {
      jsx: "automatic",
      jsxImportSource: "preact",
      drop: mode === "production" ? ["console", "debugger"] : [],
    },
    optimizeDeps: {
      include: ["preact", "preact/compat", "preact/hooks", "preact/jsx-runtime", "preact/jsx-dev-runtime"],
      esbuildOptions: {
        jsx: "automatic",
        jsxImportSource: "preact",
      },
    },
    define: {
      __APP_STACK__: JSON.stringify(appStack),
      __LOGO_FILES__: JSON.stringify(logoFiles),
      "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
    },
    server: {
      port: 3000,
      proxy: serverProxy(apiOrigin),
    },
    preview: {
      port: 3000,
      proxy: serverProxy(apiOrigin),
    },
    build: {
      outDir: "dist",
      target: "es2020",
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/preact")) return "preact";
          },
        },
      },
    },
  };
});
