type DeviceNavigator = Navigator & { deviceMemory?: number };

export function isLowRamDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const mem = (navigator as DeviceNavigator).deviceMemory;
  return typeof mem === "number" && mem > 0 && mem <= 2;
}
