import type { ThemeDef } from "@/lib/types";
import space from "@/components/themes/space";
import cyber from "@/components/themes/cyber";
import mono from "@/components/themes/mono";
import hollow from "@/components/themes/hollow";
import elegant from "@/components/themes/elegant";
import snowy from "@/components/themes/snowy";
import bloom from "@/components/themes/bloom";

export const themes: ThemeDef[] = [space, cyber, mono, elegant, bloom, hollow, snowy];

export const DEFAULT_THEME = space.id;

export const RENAMED_THEMES: Record<string, string> = { fluont: cyber.id, moon: space.id };

export function findTheme(id: string | null | undefined): ThemeDef {
  const current = id ? RENAMED_THEMES[id] ?? id : id;
  return themes.find((t) => t.id === current) ?? space;
}
