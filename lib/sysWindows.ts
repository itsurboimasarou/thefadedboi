import { useSyncExternalStore } from "react";

export type SysWindowId = "about" | "setup";

export const SETUP_KEY = "setup-done";

const open = new Set<SysWindowId>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export function openSys(id: SysWindowId) {
  if (open.has(id)) return;
  open.add(id);
  emit();
}

export function closeSys(id: SysWindowId) {
  if (!open.delete(id)) return;
  emit();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export function useSysOpen(id: SysWindowId): boolean {
  return useSyncExternalStore(subscribe, () => open.has(id), () => false);
}
