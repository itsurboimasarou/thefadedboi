import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import preact from "@preact/preset-vite";
import { getRequestListener } from "@hono/node-server";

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
const hasPhotograph = existsSync(path.join(rootDir, "node_modules/@thefadedboi/photograph/package.json"));
const hasFirebase = existsSync(path.join(rootDir, "node_modules/firebase/package.json"));
const localServicesDir = path.resolve(rootDir, "../services");
const localServicesSrc = path.join(localServicesDir, "src");
const localServicesApi = path.join(localServicesSrc, "api/index.ts");
const hasLocalServices = existsSync(localServicesApi);
const absent = path.join(rootDir, "lib/services-absent");

const photographAliases = hasLocalServices
  ? [
      { find: /^@thefadedboi\/photograph$/, replacement: path.join(localServicesSrc, "index.ts") },
      { find: /^@thefadedboi\/photograph\/api$/, replacement: localServicesApi },
      { find: /^@thefadedboi\/photograph\/apps$/, replacement: path.join(localServicesSrc, "apps.tsx") },
      { find: /^@thefadedboi\/photograph\/server$/, replacement: path.join(localServicesSrc, "server/index.ts") },
      { find: /^@thefadedboi\/photograph\/styles\.css$/, replacement: path.join(localServicesSrc, "styles.css") },
    ]
  : hasPhotograph
    ? []
    : [
        { find: /^@thefadedboi\/photograph$/, replacement: path.join(absent, "index.tsx") },
        { find: /^@thefadedboi\/photograph\/api$/, replacement: path.join(absent, "api.ts") },
        { find: /^@thefadedboi\/photograph\/apps$/, replacement: path.join(absent, "apps.tsx") },
        { find: /^@thefadedboi\/photograph\/server$/, replacement: path.join(absent, "server.ts") },
        { find: /^@thefadedboi\/photograph\/styles\.css$/, replacement: path.join(absent, "styles.css") },
      ];

const apiEntrySpec = hasLocalServices ? localServicesApi : "@thefadedboi/photograph/api";

const sharedAliases = [
  ...photographAliases,
  { find: /^@\//, replacement: `${rootDir.replace(/\\/g, "/")}/` },
];

function honoDevPlugin(): Plugin {
  return {
    name: "hono-dev-api",
    configureServer(server) {
      let lastMod: unknown = null;
      let cachedListener: ReturnType<typeof getRequestListener> | null = null;
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? "/";
        if (url === "/contacts" || url.startsWith("/contacts?")) {
          res.statusCode = 301;
          res.setHeader("Location", "/about");
          res.end();
          return;
        }
        if (!url.startsWith("/api/") && url !== "/api" && !url.startsWith("/__/auth/")) {
          return next();
        }
        try {
          const mod = await server.ssrLoadModule(apiEntrySpec);
          if (mod !== lastMod || !cachedListener) {
            const apiApp = typeof mod.createApiApp === "function" ? mod.createApiApp({ publicRoot: rootDir }) : mod.app;
            cachedListener = getRequestListener(apiApp.fetch);
            lastMod = mod;
          }
          await cachedListener(req, res);
        } catch (err) {
          server.ssrFixStacktrace(err as Error);
          next(err);
        }
      });
    },
    configurePreviewServer(server) {
      let cachedListener: ReturnType<typeof getRequestListener> | null = null;
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? "/";
        if (url === "/contacts" || url.startsWith("/contacts?")) {
          res.statusCode = 301;
          res.setHeader("Location", "/about");
          res.end();
          return;
        }
        if (!url.startsWith("/api/") && url !== "/api" && !url.startsWith("/__/auth/")) {
          return next();
        }
        try {
          if (!cachedListener) {
            const loader = await createServer({
              configFile: false,
              root: rootDir,
              appType: "custom",
              logLevel: "silent",
              server: {
                middlewareMode: true,
                fs: { allow: [rootDir, ...(hasLocalServices ? [localServicesDir] : [])] },
              },
              optimizeDeps: { noDiscovery: true },
              plugins: [preact()],
              resolve: { alias: sharedAliases },
              define: { "process.env.PHOTOGRAPH": JSON.stringify(hasPhotograph ? "on" : "") },
            });
            const mod = await loader.ssrLoadModule(apiEntrySpec);
            const apiApp = typeof mod.createApiApp === "function" ? mod.createApiApp({ publicRoot: rootDir }) : mod.app;
            cachedListener = getRequestListener(apiApp.fetch);
          }
          await cachedListener(req, res);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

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
      define: {
        "process.env.PHOTOGRAPH": JSON.stringify(hasPhotograph ? "on" : ""),
      },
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
  process.env.PHOTOGRAPH = hasPhotograph ? "on" : "";

  return {
    plugins: [preact(), honoDevPlugin(), bootHtmlPlugin()],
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
      include: [
        "preact",
        "preact/compat",
        "preact/hooks",
        "preact/jsx-runtime",
        "preact/jsx-dev-runtime",
        ...(hasFirebase ? ["firebase/app", "firebase/auth", "firebase/app-check"] : []),
      ],
      exclude: ["@thefadedboi/photograph"],
      esbuildOptions: {
        jsx: "automatic",
        jsxImportSource: "preact",
      },
    },
    define: {
      __APP_STACK__: JSON.stringify(appStack),
      __LOGO_FILES__: JSON.stringify(logoFiles),
      "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
      "process.env.PHOTOGRAPH": JSON.stringify(hasPhotograph || hasLocalServices ? "on" : ""),
      "process.env.NEXT_PUBLIC_FIREBASE_API_KEY": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_API_KEY ?? ""),
      "process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? ""),
      "process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? ""),
      "process.env.NEXT_PUBLIC_FIREBASE_APP_ID": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_APP_ID ?? ""),
      "process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_KEY": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_APPCHECK_KEY ?? ""),
    },
    server: {
      port: 3000,
      fs: {
        allow: [rootDir, ...(hasLocalServices ? [localServicesDir] : [])],
      },
    },
    preview: {
      port: 3000,
    },
    build: {
      outDir: "dist",
      target: "es2020",
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/preact")) return "preact";
            if (id.includes("node_modules/firebase") || id.includes("node_modules/@firebase")) return "firebase";
          },
        },
      },
    },
  };
});
