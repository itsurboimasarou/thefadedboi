import { render } from "preact";
import { scheduleIdlePrefetch, setupRoutes } from "./routes";
import { initRouter } from "@/lib/router";
import { getLook } from "@/lib/look";
import { loadThemeAssets } from "@/lib/themeAssets";
import App from "./App";

setupRoutes();

const root = document.getElementById("root")!;
void Promise.all([loadThemeAssets(getLook()), initRouter()]).finally(() => {
  render(<App />, root);
  scheduleIdlePrefetch();
});
