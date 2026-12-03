import { useEffect, useState } from "react";

export type OsFamily = "windows" | "apple" | "android" | "linux" | "chrome" | "other";

export interface Usage {
  used: number;
  total: number;
}

export interface SystemInfo {
  os: string;
  family: OsFamily;
  browser: string;
  display: string;
  threads: number | null;
  deviceMemory: number | null;
  heap: Usage | null;
  storage: Usage | null;
  battery: { level: number; charging: boolean } | null;
  network: string | null;
  language: string;
  timezone: string;
}

type UAData = {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{ platformVersion?: string }>;
};

function readOs(ua: string): { os: string; family: OsFamily } {
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ipad) return { os: "iPadOS", family: "apple" };
  let m = ua.match(/iPhone OS (\d+)[_.](\d+)/);
  if (m) return { os: `iOS ${m[1]}.${m[2]}`, family: "apple" };
  m = ua.match(/Android (\d+(?:\.\d+)?)/);
  if (m) return { os: `Android ${m[1]}`, family: "android" };
  if (/Windows NT 10/.test(ua)) return { os: "Windows 10/11", family: "windows" };
  if (/Windows/.test(ua)) return { os: "Windows", family: "windows" };
  if (/CrOS/.test(ua)) return { os: "ChromeOS", family: "chrome" };
  m = ua.match(/Mac OS X (\d+)[_.](\d+)/);
  if (m) return { os: "macOS", family: "apple" };
  if (/Linux/.test(ua)) return { os: "Linux", family: "linux" };
  return { os: "Unknown", family: "other" };
}

function readBrowser(ua: string): string {
  const pick = (re: RegExp, name: string) => {
    const m = ua.match(re);
    return m ? `${name} ${m[1].split(".")[0]}` : null;
  };
  return (
    pick(/EdgA?\/([\d.]+)/, "Edge") ??
    pick(/OPR\/([\d.]+)/, "Opera") ??
    pick(/SamsungBrowser\/([\d.]+)/, "Samsung Internet") ??
    pick(/FxiOS\/([\d.]+)/, "Firefox") ??
    pick(/Firefox\/([\d.]+)/, "Firefox") ??
    pick(/CriOS\/([\d.]+)/, "Chrome") ??
    pick(/Chrome\/([\d.]+)/, "Chrome") ??
    pick(/Version\/([\d.]+).*Safari/, "Safari") ??
    "Unknown"
  );
}

function snapshot(): SystemInfo {
  const ua = navigator.userAgent;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; downlink?: number };
  };
  const perf = performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } };
  const dpr = Math.round(window.devicePixelRatio * 100) / 100;
  const conn = nav.connection;
  return {
    ...readOs(ua),
    browser: readBrowser(ua),
    display: `${screen.width}×${screen.height} @ ${dpr}x`,
    threads: navigator.hardwareConcurrency || null,
    deviceMemory: nav.deviceMemory ?? null,
    heap: perf.memory ? { used: perf.memory.usedJSHeapSize, total: perf.memory.jsHeapSizeLimit } : null,
    storage: null,
    battery: null,
    network: conn?.effectiveType ? `${conn.effectiveType.toUpperCase()}${conn.downlink ? ` · ${conn.downlink} Mbps` : ""}` : null,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export function useSystemInfo(): SystemInfo | null {
  const [info, setInfo] = useState<SystemInfo | null>(null);

  useEffect(() => {
    let live = true;
    const patch = (p: Partial<SystemInfo>) => live && setInfo((cur) => (cur ? { ...cur, ...p } : cur));
    setInfo(snapshot());

    const uaData = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
    if (uaData?.platform === "Windows" && uaData.getHighEntropyValues) {
      uaData
        .getHighEntropyValues(["platformVersion"])
        .then((v) => {
          const major = parseInt(v.platformVersion ?? "", 10);
          if (major) patch({ os: major >= 13 ? "Windows 11" : "Windows 10" });
        })
        .catch(() => {});
    }

    navigator.storage?.estimate?.()
      .then((e) => e.quota && patch({ storage: { used: e.usage ?? 0, total: e.quota } }))
      .catch(() => {});

    type Battery = EventTarget & { level: number; charging: boolean };
    const getBattery = (navigator as Navigator & { getBattery?: () => Promise<Battery> }).getBattery;
    let battery: Battery | null = null;
    const onBattery = () => battery && patch({ battery: { level: battery.level, charging: battery.charging } });
    getBattery?.call(navigator)
      .then((b) => {
        battery = b;
        onBattery();
        b.addEventListener("levelchange", onBattery);
        b.addEventListener("chargingchange", onBattery);
      })
      .catch(() => {});

    const tick = setInterval(() => {
      const perf = performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } };
      if (perf.memory) patch({ heap: { used: perf.memory.usedJSHeapSize, total: perf.memory.jsHeapSizeLimit } });
    }, 3000);

    return () => {
      live = false;
      clearInterval(tick);
      battery?.removeEventListener("levelchange", onBattery);
      battery?.removeEventListener("chargingchange", onBattery);
    };
  }, []);

  return info;
}

/* fastfetch's units: binary, two decimals. */
export function formatBytes(n: number): string {
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i ? 2 : 0)} ${units[i]}`;
}
