import { useEffect, useState } from "react";
import Icon from "../ui/Icons";
import SetSelect from "./SetSelect";
import { reapplyAccentForTheme } from "./AccentSwitch";
import { reapplyGlassForTheme } from "./GlassMode";
import { THEME_EVT, getThemeMode, reapplyThemeMode, resolveTheme } from "./ThemeToggle";
import { useLocalized } from "@/lib/i18n";
import { lookUi as ui } from "@/lib/ui-strings";
import { findTheme, themes } from "@/lib/configs/themes.config";
import { getLook, inSeason, setLook, setPageColors, setPalette, useLook, usePalette } from "@/lib/look";
import { loadThemeAssets } from "@/lib/themeAssets";
import { playCyberSound, preloadCyberSound } from "../themes/cyber/sound";
import { preloadThemePreviews } from "@/lib/imagePreload";
import { useLang, type Lang } from "./LangSwitch";
import type { ThemeDef } from "@/lib/types";


export interface ThemeDraft {
  active: string;
  draft: string;
  pick: (id: string) => void;
  apply: () => void;
}

let applySeq = 0;

export function applyLook(id: string) {
  const seq = ++applySeq;
  const prev = getLook();
  const commit = () => {
    if (seq !== applySeq) return;
    setLook(id);
    reapplyThemeMode();
    reapplyAccentForTheme();
    reapplyGlassForTheme();
    if (id === "cyber" && prev !== "cyber") playCyberSound("logon");
  };
  if (id === "cyber" && prev !== "cyber") {
    preloadCyberSound("logon", undefined, true, true);
  }
  void loadThemeAssets(id).then(commit, commit);
}

export function useThemeDraft(keep: boolean): ThemeDraft {
  const active = useLook();
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    if (!keep) setDraft(null);
  }, [keep]);

  const current = draft ?? active;
  return {
    active,
    draft: current,
    pick: (id) => {
      void loadThemeAssets(id);
      setDraft(id === active ? null : id);
    },
    apply: () => {
      applyLook(current);
      setDraft(null);
    },
  };
}

function seasonRange(season: NonNullable<ThemeDef["season"]>, lang: Lang): string {
  const one = ([month, day]: [number, number]) =>
    lang === "vi"
      ? `${day}/${month}`
      : new Date(Date.UTC(2000, month - 1, day)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${one(season.from)} – ${one(season.to)}`;
}

export function ThemeLooks({ active, draft, pick, apply }: ThemeDraft) {
  const t = useLocalized(ui);
  const lang = useLang();
  const theme = findTheme(draft);
  const description = useLocalized(theme.description);
  const inUse = draft === active;
  const options = themes.filter(inSeason).map((th) => ({
    key: th.id,
    label: th.season ? `${th.name} ${t.limited}` : th.name,
    trailing: th.id === active ? "check" : undefined,
  }));

  return (
    <>
      <SetSelect value={draft} options={options} onPick={pick} label={t.looks} />
      <p className="cz-note cz-note--foot">
        {description}
        {theme.backgroundCredit && (
          <>
            <br />
            {t.backgroundCredit.replace("{author}", theme.backgroundCredit.author)} (
            <a href={theme.backgroundCredit.url} target="_blank" rel="noopener noreferrer">
              {theme.backgroundCredit.site}
            </a>
            ).
          </>
        )}
        {theme.season && <><br />{t.season.replace("{range}", seasonRange(theme.season, lang))}</>}
      </p>
      <div className="cz-row cz-row--end">
        <button type="button" className="btn btn--small" disabled={inUse} onClick={apply}>
          <Icon name="check" size={15} />
          <span className="btn-label">{inUse ? t.applied : t.apply}</span>
        </button>
      </div>
    </>
  );
}

export function ThemeVariantSelect({ themeId }: { themeId: string }) {
  const t = useLocalized(ui);
  const lang = useLang();
  const theme = findTheme(themeId);
  const current = usePalette(theme);
  if (!theme.palettes?.length) return null;
  const activeKey = current ?? theme.palettes[0].key;
  const active = theme.palettes.find((p) => p.key === activeKey) ?? theme.palettes[0];
  const options = theme.palettes.map((p) => ({ key: p.key, label: p.name[lang] }));
  return (
    <>
      <SetSelect
        value={activeKey}
        options={options}
        onPick={(key) => {
          setPalette(key, theme);
          setPageColors(false, theme.id);
          if (theme.id === getLook()) {
            reapplyThemeMode();
            reapplyAccentForTheme();
          }
        }}
        label={t.variant}
      />
      {active.description && <p className="cz-note cz-note--foot">{active.description[lang]}</p>}
    </>
  );
}

function useWantedScheme(): "dark" | "light" {
  const [scheme, setScheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const read = () => setScheme(resolveTheme(getThemeMode()));
    read();
    window.addEventListener(THEME_EVT, read);
    return () => window.removeEventListener(THEME_EVT, read);
  }, []);
  return scheme;
}

export function ThemePreview({ draft }: { draft: string }) {
  const t = useLocalized(ui);
  const theme = findTheme(draft);
  const wanted = useWantedScheme();
  const variantKey = usePalette(theme);
  const variant = theme.palettes?.find((p) => p.key === variantKey);
  const scheme = variant?.scheme ?? theme.scheme ?? wanted;
  const shot = variant?.preview?.[scheme] ?? variant?.preview?.dark ?? theme.preview?.[scheme] ?? theme.preview?.dark;

  useEffect(() => {
    preloadThemePreviews(wanted, true);
  }, [wanted]);

  return (
    <div className="theme-preview">
      {shot ? (
        <img
          key={`${theme.id}-${variantKey ?? ""}-${scheme}`}
          className="theme-preview-img"
          src={shot}
          alt={`${t.preview}: ${theme.name}`}
          width={640}
          height={400}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
      ) : (
        <span className="theme-preview-empty">{t.noPreview}</span>
      )}
    </div>
  );
}
