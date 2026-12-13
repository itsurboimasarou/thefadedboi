import { render } from "preact";
import { scheduleIdlePrefetch, setupRoutes } from "./routes";
import { initRouter } from "@/lib/router";
import { getLook } from "@/lib/look";
import { loadThemeAssets } from "@/lib/themeAssets";
import { preloadCoreImages, preloadLogos, preloadThemePreviews } from "@/lib/imagePreload";
import { preloadChangelog } from "@/lib/preload";
import App from "./App";

setupRoutes();
preloadCoreImages();
void preloadChangelog();

const root = document.getElementById("root")!;
void Promise.allSettled([loadThemeAssets(getLook()), initRouter()]).finally(() => {
  render(<App />, root);
  scheduleIdlePrefetch();
  preloadLogos();
  preloadThemePreviews();
});
