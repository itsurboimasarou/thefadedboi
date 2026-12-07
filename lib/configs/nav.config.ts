import type { Localized } from "../i18n";

export interface NavItem {
  href: string;
  label: Localized<string>;
  icon: string;
  expandable?: boolean;
  wide?: boolean;
}

const photograph = process.env.PHOTOGRAPH === "on";

export const navItems: NavItem[] = [
  { href: "/", label: { en: "Home", vi: "Trang chủ" }, icon: "home" },
  { href: "/about", label: { en: "Details", vi: "Chi tiết" }, icon: "user" },
  { href: "/portfolio", label: { en: "Portfolio", vi: "Portfolio" }, icon: "portfolio" },
  { href: "/gallery", label: { en: "Gallery", vi: "Thư viện" }, icon: "image", expandable: true, wide: true },
  ...(photograph ? [{ href: "/photograph", label: { en: "Photograph", vi: "Nhiếp ảnh" }, icon: "camera", expandable: true, wide: true }] : []),
  {
    href: "/devices",
    label: { en: "Devices & Equipment", vi: "Thiết bị & Dụng cụ" },
    icon: "devices",
  },
];

export const navOrder: string[] = navItems.map((i) => i.href);

export const expandableApps: string[] = navItems.filter((i) => i.expandable).map((i) => i.href);

export function findApp(href: string): NavItem | undefined {
  return navItems.find((i) => i.href === href);
}

export function stackNeighbour(from: string, delta: 1 | -1): string | null {
  const i = navOrder.indexOf(from);
  if (i === -1) return null;
  const j = i + delta;
  return j >= 0 && j < navOrder.length ? navOrder[j] : null;
}
