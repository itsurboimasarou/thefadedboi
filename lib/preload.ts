let pLauncher: Promise<unknown> | null = null;
let pCustom: Promise<unknown> | null = null;
let pMusic: Promise<unknown> | null = null;
let pChangelog: Promise<string> | null = null;
let changelogText = "";

export const preloadLauncher = () => (pLauncher ??= import("@/components/layout/Launcher"));
export const preloadCustomPanel = () => (pCustom ??= import("@/components/layout/CustomPanel"));
export const preloadMusicPlayer = () => (pMusic ??= import("@/components/widgets/MusicPlayer"));

export const peekChangelog = () => changelogText;

export function preloadChangelog(): Promise<string> {
  if (typeof window === "undefined") return Promise.resolve("");
  if (changelogText) return Promise.resolve(changelogText);
  if (!pChangelog) {
    pChangelog = fetch("/changelog.md")
      .then((r) => (r.ok ? r.text() : ""))
      .then((text) => {
        if (text) changelogText = text;
        return text;
      })
      .catch(() => {
        pChangelog = null;
        return "";
      });
  }
  return pChangelog;
}

export function preloadUiShell() {
  void preloadLauncher();
  void preloadCustomPanel();
  void preloadMusicPlayer();
  void preloadChangelog();
}
