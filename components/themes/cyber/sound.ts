import { createSetting } from "@/lib/setting";
import { getLook } from "@/lib/look";

export type CyberSoundKind = "ding" | "shutdown" | "logon" | "exclamation" | "error";

const ALL_KINDS: readonly CyberSoundKind[] = ["logon", "ding", "exclamation", "error", "shutdown"];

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

const TARGET_PEAK = 0.3;
const MAX_GAIN = 5;
const FALLBACK_VOLUME = 0.7;

function cyberSoundUrl(kind: CyberSoundKind, scheme: CyberSoundScheme = getCyberSoundScheme()): string {
  const folder = kind === "shutdown" ? "default" : scheme;
  return `/themes/cyber/sounds/${folder}/${kind}.mp3`;
}

// ── Zero-latency Web Audio API buffer engine ────────────────────────────────
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let unlockBound = false;
let hasGesture = false;

const rawCache = new Map<string, Promise<ArrayBuffer | null>>();
const bufferCache = new Map<string, AudioBuffer>();
const gainCache = new WeakMap<AudioBuffer, number>();
const decodeInflight = new Map<string, Promise<AudioBuffer | null>>();

function bufferGain(buf: AudioBuffer): number {
  const cached = gainCache.get(buf);
  if (cached !== undefined) return cached;
  let peak = 0;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
  }
  const gain = peak > 0.001 ? Math.min(MAX_GAIN, TARGET_PEAK / peak) : 1;
  gainCache.set(buf, gain);
  return gain;
}

let activeSource: AudioBufferSourceNode | null = null;
let activeFallback: HTMLAudioElement | null = null;
let pendingUnlockCleanup: (() => void) | null = null;
let lastDeferredAt = 0;

export const justPlayedDeferredSound = () => performance.now() - lastDeferredAt < 150;

function clearPendingUnlock() {
  if (!pendingUnlockCleanup) return;
  pendingUnlockCleanup();
  pendingUnlockCleanup = null;
}

function userHasInteracted(): boolean {
  if (typeof navigator !== "undefined") {
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation;
    if (ua && typeof ua.hasBeenActive === "boolean") {
      if (ua.hasBeenActive) hasGesture = true;
      return ua.hasBeenActive;
    }
  }
  return hasGesture;
}

function getAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioCtx) return audioCtx;
  if (!userHasInteracted()) return null;
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor({ latencyHint: "interactive" });
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 1;
    if (typeof audioCtx.createDynamicsCompressor === "function") {
      const limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.value = -1;
      limiter.knee.value = 3;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.08;
      masterGain.connect(limiter);
      limiter.connect(audioCtx.destination);
    } else {
      masterGain.connect(audioCtx.destination);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function decodeAllFetched() {
  if (!audioCtx) return;
  for (const url of rawCache.keys()) {
    if (!bufferCache.has(url)) void loadBuffer(url);
  }
}

function isActivatingKey(e: Event): boolean {
  if (e.type !== "keydown") return true;
  const key = (e as KeyboardEvent).key;
  return key !== "Escape" && key !== "Shift" && key !== "Control" && key !== "Alt" && key !== "Meta" && key !== "Tab";
}

function unlockFromGesture(): boolean {
  if (typeof navigator !== "undefined") {
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation;
    if (ua && typeof ua.hasBeenActive === "boolean" && !ua.hasBeenActive) return false;
  }
  hasGesture = true;
  const ctx = getAudioCtx();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  decodeAllFetched();
  return !!ctx;
}

const UNLOCK_EVENTS = ["pointerup", "click", "touchend", "keydown"] as const;

function ensureGestureUnlock() {
  if (typeof window === "undefined" || unlockBound) return;
  unlockBound = true;
  const onGesture = (e: Event) => {
    if (!isActivatingKey(e)) return;
    unlockFromGesture();
    if (audioCtx?.state === "running") {
      for (const evt of UNLOCK_EVENTS) window.removeEventListener(evt, onGesture, true);
    }
  };
  for (const evt of UNLOCK_EVENTS) {
    window.addEventListener(evt, onGesture, { capture: true, passive: true });
  }
}

function fetchRaw(url: string): Promise<ArrayBuffer | null> {
  let req = rawCache.get(url);
  if (!req) {
    req = fetch(url, { cache: "force-cache" })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
    rawCache.set(url, req);
    req.then((buf) => {
      if (!buf) rawCache.delete(url);
    });
  }
  return req;
}

function loadBuffer(url: string): Promise<AudioBuffer | null> {
  const ready = bufferCache.get(url);
  if (ready) return Promise.resolve(ready);

  let task = decodeInflight.get(url);
  if (!task) {
    task = (async () => {
      const raw = await fetchRaw(url);
      if (!raw) return null;
      const ctx = getAudioCtx();
      if (!ctx) return null;
      try {
        // Slice so the cached ArrayBuffer remains reusable if decodeAudioData detaches it.
        const decoded = await ctx.decodeAudioData(raw.slice(0));
        bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      }
    })().finally(() => {
      decodeInflight.delete(url);
    });
    decodeInflight.set(url, task);
  }
  return task;
}

function stopActivePreview() {
  if (activeSource) {
    try {
      activeSource.stop();
    } catch {}
    activeSource = null;
  }
  if (activeFallback) {
    try {
      activeFallback.pause();
      activeFallback.currentTime = 0;
    } catch {}
    activeFallback = null;
  }
}

function startBuffer(
  buf: AudioBuffer,
  opts?: { interrupt?: boolean; onEnded?: () => void }
): AudioBufferSourceNode | null {
  const ctx = getAudioCtx();
  if (!ctx || !masterGain) return null;
  if (opts?.interrupt) stopActivePreview();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const gainNode = ctx.createGain();
  gainNode.gain.value = bufferGain(buf);
  src.connect(gainNode);
  gainNode.connect(masterGain);
  if (opts?.interrupt) activeSource = src;
  src.onended = () => {
    if (activeSource === src) activeSource = null;
    opts?.onEnded?.();
  };
  src.start(0);
  return src;
}

function playFallbackAudio(
  url: string,
  opts?: { interrupt?: boolean; onEnded?: () => void; onBlocked?: () => void }
): HTMLAudioElement | null {
  try {
    if (opts?.interrupt) stopActivePreview();
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.volume = FALLBACK_VOLUME;
    if (opts?.interrupt) activeFallback = audio;
    if (opts?.onEnded) {
      audio.addEventListener("ended", opts.onEnded, { once: true });
      audio.addEventListener("error", opts.onEnded, { once: true });
    }
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" && opts?.onBlocked) {
          opts.onBlocked();
        } else {
          opts?.onEnded?.();
        }
      });
    }
    return audio;
  } catch {
    opts?.onEnded?.();
    return null;
  }
}

function deferUntilGesture(kind: CyberSoundKind, opts?: { force?: boolean; scheme?: CyberSoundScheme; interrupt?: boolean }) {
  clearPendingUnlock();
  const onGesture = (e: Event) => {
    if (!isActivatingKey(e)) return;
    if (!unlockFromGesture()) return;
    clearPendingUnlock();
    lastDeferredAt = performance.now();
    if (!opts?.force && (getLook() !== "cyber" || !getCyberSoundOn())) return;
    playCyberSound(kind, { ...opts, retryOnGesture: false });
  };
  const expire = setTimeout(clearPendingUnlock, 20000);
  for (const evt of UNLOCK_EVENTS) {
    window.addEventListener(evt, onGesture, { capture: true, passive: true });
  }
  pendingUnlockCleanup = () => {
    clearTimeout(expire);
    for (const evt of UNLOCK_EVENTS) window.removeEventListener(evt, onGesture, true);
  };
}

/** Pre-fetch (and decode once AudioContext is unlocked by a user gesture) a single Cyber sound. */
export function preloadCyberSound(
  kind: CyberSoundKind,
  scheme?: CyberSoundScheme,
  fromGesture = false,
  force = false
) {
  if (typeof window === "undefined") return;
  if ((!force && getLook() !== "cyber") || !getCyberSoundOn()) return;
  ensureGestureUnlock();
  const url = cyberSoundUrl(kind, scheme);
  if (fromGesture && unlockFromGesture()) {
    void loadBuffer(url);
  } else if (audioCtx) {
    void loadBuffer(url);
  } else {
    void fetchRaw(url);
  }
}

/** Pre-fetch all 5 sounds of the active (or given) scheme; decodes automatically once a gesture unlocks AudioContext. */
export function preloadCyberScheme(scheme: CyberSoundScheme = getCyberSoundScheme(), force = false) {
  if (typeof window === "undefined") return;
  if (!force && !getCyberSoundOn()) return;
  ensureGestureUnlock();
  for (const kind of ALL_KINDS) {
    const url = cyberSoundUrl(kind, scheme);
    if (audioCtx) void loadBuffer(url);
    else void fetchRaw(url);
  }
}

/** Gently pre-fetch every scheme's `ding.mp3` when the sound picker opens for 0 ms variant previewing. */
export function preloadAllSchemeDings() {
  if (typeof window === "undefined") return;
  ensureGestureUnlock();
  for (const s of CYBER_SOUND_SCHEMES) {
    const url = cyberSoundUrl("ding", s.key);
    if (audioCtx) void loadBuffer(url);
    else void fetchRaw(url);
  }
}

export function playCyberSound(
  kind: CyberSoundKind = "ding",
  opts?: { force?: boolean; scheme?: CyberSoundScheme; interrupt?: boolean; retryOnGesture?: boolean }
): void {
  if (typeof window === "undefined") return;
  if (!opts?.force && getLook() !== "cyber") return;
  if (!opts?.force && !getCyberSoundOn()) return;

  ensureGestureUnlock();
  clearPendingUnlock();

  const url = cyberSoundUrl(kind, opts?.scheme);

  // Never create or start an AudioContext before the browser has seen a user gesture.
  if (!userHasInteracted()) {
    void fetchRaw(url);
    if (opts?.retryOnGesture) deferUntilGesture(kind, opts);
    return;
  }

  const ctx = getAudioCtx();

  const playReadyBuffer = (buf: AudioBuffer) => {
    if (!ctx) {
      playFallbackAudio(url, {
        interrupt: opts?.interrupt,
        onBlocked: opts?.retryOnGesture ? () => deferUntilGesture(kind, opts) : undefined,
      });
      return;
    }
    if (ctx.state === "running") {
      startBuffer(buf, { interrupt: opts?.interrupt });
      return;
    }
    ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") startBuffer(buf, { interrupt: opts?.interrupt });
        else if (opts?.retryOnGesture) deferUntilGesture(kind, opts);
      })
      .catch(() => {
        if (opts?.retryOnGesture) deferUntilGesture(kind, opts);
      });
  };

  // Fast path: buffer already decoded in RAM -> instant (< 3 ms) playback.
  const cached = bufferCache.get(url);
  if (cached) {
    playReadyBuffer(cached);
    return;
  }

  // Decode path: bytes are usually already in rawCache -> decodes in a few ms.
  void loadBuffer(url).then((buf) => {
    if (buf) {
      playReadyBuffer(buf);
    } else {
      playFallbackAudio(url, {
        interrupt: opts?.interrupt,
        onBlocked: opts?.retryOnGesture ? () => deferUntilGesture(kind, opts) : undefined,
      });
    }
  });
}

export function playCyberSoundAndWait(
  kind: CyberSoundKind,
  maxWaitMs = 2400,
  opts?: { force?: boolean; scheme?: CyberSoundScheme }
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!opts?.force && getLook() !== "cyber") return Promise.resolve();
  if (!opts?.force && !getCyberSoundOn()) return Promise.resolve();
  if (!userHasInteracted()) return Promise.resolve();

  ensureGestureUnlock();
  clearPendingUnlock();

  const url = cyberSoundUrl(kind, opts?.scheme);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, maxWaitMs);

    const runWithBuffer = (buf: AudioBuffer) => {
      const ctx = getAudioCtx();
      if (!ctx) {
        playFallbackAudio(url, { onEnded: finish });
        return;
      }
      const go = () => {
        if (settled) return;
        if (ctx.state === "running") startBuffer(buf, { onEnded: finish });
        else finish();
      };
      if (ctx.state === "running") go();
      else ctx.resume().then(go).catch(finish);
    };

    const cached = bufferCache.get(url);
    if (cached) {
      runWithBuffer(cached);
      return;
    }

    void loadBuffer(url).then((buf) => {
      if (settled) return;
      if (buf) runWithBuffer(buf);
      else playFallbackAudio(url, { onEnded: finish });
    });
  });
}
