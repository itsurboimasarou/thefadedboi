import type { ThemeDef } from "@/lib/types";
import fluont from "@/components/themes/fluont";
import moon from "@/components/themes/moon";
import mono from "@/components/themes/mono";
import hollow from "@/components/themes/hollow";
import elegant from "@/components/themes/elegant";
import snowy from "@/components/themes/snowy";

export const themes: ThemeDef[] = [fluont, moon, mono, elegant, hollow, snowy];

export const DEFAULT_THEME = fluont.id;

export function findTheme(id: string | null | undefined): ThemeDef {
  return themes.find((t) => t.id === id) ?? fluont;
}
