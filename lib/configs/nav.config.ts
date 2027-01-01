import type { Localized } from "../i18n";

export interface WindowSize {
  w: number;
  h: number;
}

export interface NavItem {
  href: string;
  label: Localized<string>;
  icon: string;
  expandable?: boolean;
  resizable?: boolean;
  wide?: boolean;
  size?: WindowSize | Localized<WindowSize>;
}

export const navItems: NavItem[] = [
  { href: "/", label: { en: "Home", vi: "Trang chủ" }, icon: "home" },
  {
    href: "/about",
    label: { en: "masarou", vi: "masarou" },
    icon: "user",
    expandable: false,
    resizable: false,
    size: {
      en: { w: 1180, h: 1070 },
      vi: { w: 1180, h: 1098 },
    },
  },
  { href: "/portfolio", label: { en: "Portfolio", vi: "Portfolio" }, icon: "portfolio", expandable: true },
  { href: "/gallery", label: { en: "Gallery", vi: "Thư viện" }, icon: "image", expandable: true, wide: true },
  {
    href: "/devices",
    label: { en: "Devices & Equipment", vi: "Thiết bị & Dụng cụ" },
    icon: "devices",
    expandable: true,
  },
];

export const navOrder: string[] = navItems.map((i) => i.href);

export const expandableApps: string[] = navItems.filter((i) => i.href !== "/" && i.expandable !== false).map((i) => i.href);

export function findApp(href: string): NavItem | undefined {
  return navItems.find((i) => i.href === href);
}

export function stackNeighbour(from: string, delta: 1 | -1): string | null {
  const i = navOrder.indexOf(from);
  if (i === -1) return null;
  const j = i + delta;
  return j >= 0 && j < navOrder.length ? navOrder[j] : null;
}
