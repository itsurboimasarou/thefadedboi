import { createSetting } from "@/lib/setting";
import { getLook } from "@/lib/look";

export type CyberSoundKind = "ding" | "shutdown" | "logon" | "exclamation" | "error";

export const CYBER_SOUND_SCHEMES = [
  { key: "default", en: "Windows Default", vi: "Mặc định Windows" },
  { key: "afternoon", en: "Afternoon", vi: "Afternoon" },
  { key: "calligraphy", en: "Calligraphy", vi: "Calligraphy" },
  { key: "characters", en: "Characters", vi: "Characters" },
  { key: "cityscape", en: "Cityscape", vi: "Cityscape" },
  { key: "delta", en: "Delta", vi: "Delta" },
  { key: "festival", en: "Festival", vi: "Festival" },
  { key: "garden", en: "Garden", vi: "Garden" },
  { key: "heritage", en: "Heritage", vi: "Heritage" },
  { key: "landscape", en: "Landscape", vi: "Landscape" },
  { key: "quirky", en: "Quirky", vi: "Quirky" },
  { key: "raga", en: "Raga", vi: "Raga" },
  { key: "savannah", en: "Savannah", vi: "Savannah" },
  { key: "sonata", en: "Sonata", vi: "Sonata" },
] as const;

export type CyberSoundScheme = (typeof CYBER_SOUND_SCHEMES)[number]["key"];

const VALID_SCHEMES = new Set<string>(CYBER_SOUND_SCHEMES.map((s) => s.key));

const CYBER_SOUND_ON_KEY = "cyber-sound-on";
const CYBER_SOUND_SCHEME_KEY = "cyber-sound-scheme";
export const CYBER_SOUND_KEYS = [CYBER_SOUND_ON_KEY, CYBER_SOUND_SCHEME_KEY] as const;

const soundOnSetting = createSetting<boolean>({
  key: CYBER_SOUND_ON_KEY,
  event: "cyber-sound-on-change",
  fallback: true,
  parse: (raw) => raw !== "0",
  serialize: (v) => (v ? "1" : "0"),
});

const soundSchemeSetting = createSetting<CyberSoundScheme>({
  key: CYBER_SOUND_SCHEME_KEY,
  event: "cyber-sound-scheme-change",
  fallback: "default",
  parse: (raw) => (raw && VALID_SCHEMES.has(raw) ? (raw as CyberSoundScheme) : "default"),
});

const getCyberSoundOn = soundOnSetting.get;
export const setCyberSoundOn = soundOnSetting.set;
export const useCyberSoundOn = soundOnSetting.use;

const getCyberSoundScheme = soundSchemeSetting.get;
export const setCyberSoundScheme = soundSchemeSetting.set;
export const useCyberSoundScheme = soundSchemeSetting.use;

function cyberSoundUrl(kind: CyberSoundKind, scheme: CyberSoundScheme = getCyberSoundScheme()): string {
  const folder = kind === "shutdown" ? "default" : scheme;
  return `/themes/cyber/sounds/${folder}/${kind}.mp3`;
}

let activePreview: HTMLAudioElement | null = null;
let pendingUnlockCleanup: (() => void) | null = null;
let audioUnlocked = false;
let lastDeferredAt = 0;
const preloadCache = new Map<string, HTMLAudioElement>();
const playGen = new WeakMap<HTMLAudioElement, number>();

export const justPlayedDeferredSound = () => performance.now() - lastDeferredAt < 150;

function clearPendingUnlock() {
  if (!pendingUnlockCleanup) return;
  pendingUnlockCleanup();
  pendingUnlockCleanup = null;
}

function createAudio(kind: CyberSoundKind, scheme?: CyberSoundScheme): HTMLAudioElement {
  const url = cyberSoundUrl(kind, scheme);
  const cached = preloadCache.get(url);
  if (cached && cached.paused) {
    playGen.set(cached, (playGen.get(cached) ?? 0) + 1);
    cached.muted = false;
    cached.currentTime = 0;
    cached.volume = 0.72;
    return cached;
  }
  const audio = new Audio(url);
  audio.preload = "auto";
  audio.volume = 0.72;
  return audio;
}

function primeAudio(audio: HTMLAudioElement) {
  if (audioUnlocked) return;
  const gen = (playGen.get(audio) ?? 0) + 1;
  playGen.set(audio, gen);
  audio.muted = true;
  try {
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        audioUnlocked = true;
        if (playGen.get(audio) !== gen) return;
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch(() => {
        if (playGen.get(audio) === gen) audio.muted = false;
      });
    } else {
      if (playGen.get(audio) === gen) {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }
    }
  } catch {
    if (playGen.get(audio) === gen) audio.muted = false;
  }
}

export function preloadCyberSound(kind: CyberSoundKind, scheme?: CyberSoundScheme, fromGesture = false) {
  if (typeof window === "undefined") return;
  if (getLook() !== "cyber" || !getCyberSoundOn()) return;
  const url = cyberSoundUrl(kind, scheme);
  let audio = preloadCache.get(url);
  if (!audio) {
    audio = new Audio(url);
    audio.preload = "auto";
    audio.volume = 0.72;
    try {
      audio.load();
    } catch {}
    preloadCache.set(url, audio);
  }
  if (fromGesture) primeAudio(audio);
  if (!audioUnlocked) {
    const target = audio;
    const unlock = () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      primeAudio(target);
    };
    window.addEventListener("pointerdown", unlock, { once: true, capture: true });
    window.addEventListener("keydown", unlock, { once: true, capture: true });
  }
}

export function playCyberSound(
  kind: CyberSoundKind = "ding",
  opts?: { force?: boolean; scheme?: CyberSoundScheme; interrupt?: boolean; retryOnGesture?: boolean }
): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!opts?.force && getLook() !== "cyber") return null;
  if (!opts?.force && !getCyberSoundOn()) return null;

  clearPendingUnlock();

  try {
    if (opts?.interrupt && activePreview) {
      activePreview.pause();
      activePreview.currentTime = 0;
    }
    const audio = createAudio(kind, opts?.scheme);
    if (opts?.interrupt) activePreview = audio;
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        audioUnlocked = true;
      }).catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : "";
        if (name !== "NotAllowedError") {
          try {
            const fresh = new Audio(cyberSoundUrl(kind, opts?.scheme));
            fresh.volume = 0.72;
            fresh.play().catch(() => {});
          } catch {}
          return;
        }
        if (!opts?.retryOnGesture) return;
        const onGesture = () => {
          clearPendingUnlock();
          audioUnlocked = true;
          lastDeferredAt = performance.now();
          if (!opts?.force && (getLook() !== "cyber" || !getCyberSoundOn())) return;
          try {
            const retry = createAudio(kind, opts?.scheme);
            retry.play().catch(() => {});
          } catch {}
        };
        const expire = setTimeout(clearPendingUnlock, 20000);
        window.addEventListener("pointerdown", onGesture, { once: true, capture: true });
        window.addEventListener("keydown", onGesture, { once: true, capture: true });
        pendingUnlockCleanup = () => {
          clearTimeout(expire);
          window.removeEventListener("pointerdown", onGesture, true);
          window.removeEventListener("keydown", onGesture, true);
        };
      });
    }
    return audio;
  } catch {
    return null;
  }
}

export function playCyberSoundAndWait(
  kind: CyberSoundKind,
  maxWaitMs = 2400,
  opts?: { force?: boolean; scheme?: CyberSoundScheme }
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!opts?.force && getLook() !== "cyber") return Promise.resolve();
  if (!opts?.force && !getCyberSoundOn()) return Promise.resolve();

  clearPendingUnlock();

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, maxWaitMs);

    try {
      const audio = createAudio(kind, opts?.scheme);
      audio.addEventListener("ended", finish, { once: true });
      audio.addEventListener("error", finish, { once: true });
      const p = audio.play();
      if (p && typeof p.catch === "function") p.catch(finish);
    } catch {
      finish();
    }
  });
}
