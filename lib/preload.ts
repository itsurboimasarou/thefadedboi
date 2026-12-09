let pLauncher: Promise<unknown> | null = null;
let pCustom: Promise<unknown> | null = null;
let pMusic: Promise<unknown> | null = null;
let pAbout: Promise<unknown> | null = null;
let pPerf: Promise<unknown> | null = null;
let pSetup: Promise<unknown> | null = null;

export const preloadLauncher = () => (pLauncher ??= import("@/components/layout/Launcher"));
export const preloadCustomPanel = () => (pCustom ??= import("@/components/layout/CustomPanel"));
export const preloadMusicPlayer = () => (pMusic ??= import("@/components/widgets/MusicPlayer"));
export const preloadAboutApp = () => (pAbout ??= import("@/components/content/AboutApp"));
export const preloadPerfDialog = () => (pPerf ??= import("@/components/content/PerfDialog"));
export const preloadSetupWizard = () => (pSetup ??= import("@/components/content/SetupWizard"));

export function preloadUiShell() {
  void preloadLauncher();
  void preloadCustomPanel();
  void preloadAboutApp();
  void preloadMusicPlayer();
}
