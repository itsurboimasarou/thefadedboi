import { Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "../ui/Icons";
import Card from "./PanelCard";
import ThemeToggle, { AutoThemeToggle } from "../controls/ThemeToggle";
import { useLiteMode } from "../controls/LiteMode";
import StarToggle, { StarRateControl, useSkyAllowed, useSkyUi, useStars } from "../controls/StarMode";
import GlassToggle, { GlassTintControl, useGlass } from "../controls/GlassMode";
import ShapeControl from "../controls/HuBarShape";
import BoxToneControl from "../controls/BoxTone";
import {
  useBackdropAvailability,
  useBackdropChoice,
  setBackdropChoice,
  useMediaBackdrop,
  setMediaBackdrop,
  mediaAvailable,
  type BackdropChoice,
} from "@/lib/backdrop";
import {
  AccentBgMixControl,
  AccentBgMotionToggle,
  GradientAngleControl,
  GradientDirControl,
  GradientGrainControl,
  GradientSpeedControl,
  GradientPreview,
  GradientStyleSelect,
  useGradientChoice,
  useAccentBgMotion,
} from "../controls/AccentBackground";
import SetSelect, { type SelectOption } from "../controls/SetSelect";
import {
  PrsmMusicToggle,
  PrsmStyleSelect,
  PrsmDimControl,
  PrsmMusicDirControl,
  PrsmMusicStyleSelect,
  PrsmMusicColorSelect,
  PrsmShapeSelect,
  PrsmSensControl,
  PrsmFollowSelect,
  PrsmSizeControl,
  PrsmLightControl,
  PrsmPulseControl,
  PrsmWaveDirControl,
  PrsmWaveToggle,
  MediaBackdropToggle,
  usePrsmStyle,
  usePrsmWave,
  usePrsmMusic,
  usePrsmMusicStyle,
} from "../controls/Luminated";
import AccentSwitch from "../controls/AccentSwitch";
import AccentSetSwitch from "../controls/AccentSetSwitch";
import LogoSwitch from "../controls/LogoSwitch";
import EntranceStyleControl, { EntranceShuffleToggle } from "../controls/EntranceStyle";
import { ThemeLooks, ThemePreview, ThemeVariantSelect, useThemeDraft } from "../controls/ThemeSwitch";
import { useForcedScheme, useLookTheme, useThemeAccent } from "@/lib/look";
import { findTheme } from "@/lib/configs/themes.config";
import PerfIndicator from "../widgets/PerfIndicator";
import { useInert } from "@/lib/functions/useInert";
import { displayZoom, usePanelFit } from "@/lib/functions/usePanelFit";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi as ui, customPanelUi, accentBgUi, prsmUi, entranceUi, glassUi, lookUi, boxToneUi } from "@/lib/ui-strings";

const BACKDROPS: BackdropChoice[] = ["none", "gradient", "luminated"];

const backdropIcons: Record<BackdropChoice, string> = {
  none: "slash",
  gradient: "gradient",
  luminated: "luminated",
};

type Tab = "look" | "theme" | "backdrop" | "effects" | "identity";

const TABS: { key: Tab; icon: string }[] = [
  { key: "look", icon: "component" },
  { key: "theme", icon: "theme" },
  { key: "effects", icon: "bubble" },
  { key: "backdrop", icon: "imageMountain" },
  { key: "identity", icon: "shapes" },
];

const MIN_HEIGHT = 420;

export default function CustomPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useLocalized(ui);
  const ct = useLocalized(customPanelUi);
  const et = useLocalized(entranceUi);
  const gt = useLocalized(glassUi);
  const bgT = useLocalized(accentBgUi);
  const { t: starT, icon: skyIcon } = useSkyUi();
  const lookT = useLocalized(lookUi);
  const boxToneT = useLocalized(boxToneUi);
  const themeHasPalettes = !!useLookTheme().palettes?.length;
  const forcedScheme = !!useForcedScheme();
  const forcedShape = !!useLookTheme().shape;
  const isCyber = useLookTheme().id === "cyber";
  const entranceLocked = isCyber;
  const glassLocked = isCyber;
  const effectsHidden = isCyber;
  const shapesHidden = isCyber;
  const ThemeBackdropControls = useLookTheme().backdropControls;
  const ThemeControls = useLookTheme().themeControls;
  const ownAccent = !!useThemeAccent();
  const [tab, setTab] = useState<Tab>("look");
  const themeDraft = useThemeDraft(open && tab === "look");
  const draftTheme = findTheme(themeDraft.draft);
  const draftHasVariants = !!draftTheme.palettes?.length;
  const DraftLookControls = draftTheme.lookControls;

  const liteOn = useLiteMode();
  const gradient = useGradientChoice();
  const gradientOn = gradient !== "none";
  const driftOn = useAccentBgMotion() && !liteOn;
  const backdropAvail = useBackdropAvailability();
  const backdropKind = useBackdropChoice();
  const gradientUsable = backdropKind === "gradient";
  const mediaOn = useMediaBackdrop();
  const prsmStyle = usePrsmStyle();
  const prsmWave = usePrsmWave();
  const prsmMusic = usePrsmMusic();
  const prsmMusicStyle = usePrsmMusicStyle();
  const it = useLocalized(prsmUi);
  const noMedia =
    !mediaAvailable(backdropAvail, "video") && !mediaAvailable(backdropAvail, "image");
  const backdropLabels: Record<BackdropChoice, string> = {
    none: t.backdropNone,
    gradient: t.backdropGradient,
    luminated: t.backdropLuminated,
  };
  const backdropOptions: SelectOption<BackdropChoice>[] = BACKDROPS.map((k) => ({
    key: k,
    label: backdropLabels[k],
    icon: backdropIcons[k],
  }));
  const glassOn = useGlass() !== "off";
  const starsOn = useStars();
  const skyOn = useSkyAllowed();

  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useInert(panelRef, !open);
  usePanelFit(panelRef, bodyRef, MIN_HEIGHT, displayZoom, open);

  useEffect(() => {
    if ((effectsHidden && tab === "effects") || (shapesHidden && tab === "identity")) {
      setTab("look");
    }
  }, [effectsHidden, shapesHidden, tab]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [tab, open]);

  const tabLabels: Record<Tab, string> = {
    look: ct.tabLooks,
    theme: ct.tabTheme,
    backdrop: ct.tabBackdrop,
    effects: ct.tabEffects,
    identity: ct.tabIdentity,
  };
  const visibleTabs = isCyber
    ? TABS.filter((x) => x.key !== "effects" && x.key !== "identity")
    : TABS;
  const tabIndex = Math.max(0, visibleTabs.findIndex((x) => x.key === tab));

  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabsRef.current;
    if (!bar || !open) return;
    const place = () => {
      const on = bar.querySelector<HTMLElement>(".cz-tab--on");
      if (!on) return;
      bar.style.setProperty("--cz-x", `${on.offsetLeft}px`);
      bar.style.setProperty("--cz-w", `${on.offsetWidth}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(bar);
    for (const el of bar.children) ro.observe(el);
    return () => ro.disconnect();
  }, [tab, open, visibleTabs.length]);

  return (
    <div
      id="custom-panel"
      ref={panelRef}
      className={`control-panel custom-panel${open ? " control-panel--open" : ""}`}
      role="dialog"
      aria-label={ct.title}
    >
      <div className="panel-head">
        <h2 className="h-with-icon panel-title">
          <Icon name="wallBrush" size={18} />
          <span className="panel-title-text">{ct.title}</span>
        </h2>
        <div className="panel-head-actions">
          <PerfIndicator variant="pill" />
          <button
            type="button"
            className="panel-icon-btn panel-close-btn"
            onClick={onClose}
            aria-label={t.close}
            data-tip={t.close}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>

      <div className="cz-sheet">
        <div
          className="cz-tabs"
          ref={tabsRef}
          role="tablist"
          aria-label={ct.title}
          style={{ "--cz-tab": tabIndex, "--cz-tabs": visibleTabs.length } as CSSProperties}
        >
        {visibleTabs.map(({ key, icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`cz-tab-${key}`}
            aria-selected={tab === key}
            aria-controls="cz-body"
            className={`cz-tab${tab === key ? " cz-tab--on" : ""}`}
            onClick={() => setTab(key)}
          >
            <Icon name={icon} size={15} />
            <span className="cz-tab-label">{tabLabels[key]}</span>
          </button>
        ))}
      </div>

      <div className="cz-body" id="cz-body" ref={bodyRef} role="tabpanel" aria-labelledby={`cz-tab-${tab}`}>
        <div className="cz-stack" key={tab}>
          {tab === "look" && (
            <>
              <Card icon="colorFilter" title={lookT.looks} tip={lookT.tip} tipLabel={lookT.about}>
                <ThemeLooks {...themeDraft} />
              </Card>
              {draftHasVariants && (
                <Card icon="spark" title={lookT.variants} tip={lookT.variantsTip} tipLabel={lookT.variants}>
                  <ThemeVariantSelect themeId={themeDraft.draft} />
                </Card>
              )}
              {DraftLookControls && (
                <Suspense fallback={null}>
                  <DraftLookControls />
                </Suspense>
              )}
              <Card icon="display" title={lookT.preview}>
                <ThemePreview draft={themeDraft.draft} />
              </Card>
            </>
          )}

          {tab === "theme" && (
            <>
              <Card
                icon="shirt"
                title={t.appearance}
                tip={t.appearanceTip}
                tipLabel={t.aboutAppearance}
                control={<><ThemeToggle /><AutoThemeToggle /></>}
              >
                {forcedScheme && <p className="cz-note cz-note--flush">{lookT.schemeNote}</p>}
              </Card>
              {ThemeControls && (
                <Suspense fallback={null}>
                  <ThemeControls />
                </Suspense>
              )}
              <Card icon="colorSwatch" title={t.colorSets}>
                <AccentSetSwitch />
                {ownAccent && (
                  <p className="cz-note cz-note--foot">{themeHasPalettes ? lookT.byThemeVariantsNote : lookT.byThemeNote}</p>
                )}
              </Card>
              {!ownAccent && (
                <Card icon="paintbrush" title={t.accentColor}>
                  <AccentSwitch />
                </Card>
              )}
            </>
          )}

          {tab === "backdrop" && (
            <>
              <Card icon="imageMountain" title={t.backdrop} tip={t.backdropTip} tipLabel={t.aboutBackdrop}>
                <SetSelect
                  value={backdropKind}
                  options={backdropOptions}
                  onPick={setBackdropChoice}
                  label={t.backdrop}
                />
              </Card>
              <Card
                icon="media"
                title={t.mediaBackdrop}
                tip={t.mediaBackdropTip}
                tipLabel={t.aboutMediaBackdrop}
                control={
                  <MediaBackdropToggle
                    on={mediaOn && !noMedia}
                    disabled={noMedia}
                    label={t.mediaBackdrop}
                    onToggle={() => setMediaBackdrop(!mediaOn)}
                  />
                }
              />
              {backdropKind === "luminated" && (
                <Card icon="luminated" title={it.title} tip={it.tip} tipLabel={it.about}>
                  <div className="cz-sub cz-sub--first">
                    <span className="cz-pair-name">{it.shape}</span>
                    <PrsmShapeSelect />
                    {prsmStyle === "gradient" ? <PrsmLightControl /> : <PrsmDimControl />}
                  </div>
                  <div className="cz-sub">
                    <span className="cz-pair-name">{it.style}</span>
                    <PrsmStyleSelect />
                    {prsmStyle === "cursor" && (
                      <>
                        <span className="cz-pair-name">{it.follow}</span>
                        <PrsmFollowSelect />
                        <PrsmSizeControl />
                      </>
                    )}
                  </div>
                  <div className="cz-pair cz-pair--three">
                    <div className="cz-pair-item">
                      <span className="cz-pair-name">{it.wave}</span>
                      <PrsmWaveToggle disabled={prsmStyle !== "gradient"} lite={liteOn} />
                    </div>
                    <div className="cz-pair-item">
                      <span className="cz-pair-name">{it.direction}</span>
                      <PrsmWaveDirControl
                        disabled={liteOn || prsmStyle !== "gradient" || !prsmWave}
                      />
                    </div>
                    <div className="cz-pair-item">
                      <span className="cz-pair-name">{it.music}</span>
                      <PrsmMusicToggle disabled={liteOn} />
                    </div>
                  </div>
                  {prsmMusic && !liteOn && (
                    <div className="cz-sub">
                      <span className="cz-pair-name">{it.musicStyle}</span>
                      <PrsmMusicStyleSelect />
                      <span className="cz-pair-name">{it.musicColor}</span>
                      <PrsmMusicColorSelect />
                      <PrsmSensControl />
                      <PrsmPulseControl />
                      {prsmMusicStyle === "spectrum" && (
                        <div className="cz-row">
                          <span className="cz-pair-name">{it.musicDir}</span>
                          <PrsmMusicDirControl />
                        </div>
                      )}
                    </div>
                  )}
                  <p className="cz-note cz-note--foot">{mediaOn && !noMedia ? it.homeNote : it.musicNote}</p>
                </Card>
              )}
              {backdropKind === "gradient" && (
              <Card
                icon="gradient"
                title={t.gradientBg}
                tip={`${bgT.backgroundTip} ${bgT.motionTip}`}
                tipLabel={bgT.aboutBackground}
              >
                <GradientPreview />
                <GradientStyleSelect />
                {!gradientOn && ThemeBackdropControls && (
                  <Suspense fallback={null}>
                    <ThemeBackdropControls />
                  </Suspense>
                )}
                {gradientOn && (
                  <>
                    <div className="cz-pair">
                      <div className="cz-pair-item">
                        <span className="cz-pair-name">{bgT.tone}</span>
                        <AccentBgMixControl disabled={!gradientUsable} />
                      </div>
                      {gradient === "linear" ? (
                        <div className="cz-pair-item">
                          <span className="cz-pair-name">{bgT.direction}</span>
                          <GradientDirControl disabled={!gradientUsable} />
                        </div>
                      ) : (
                        <div className="cz-pair-item">
                          <span className="cz-pair-name">{bgT.drifting}</span>
                          <AccentBgMotionToggle disabled={!gradientUsable} />
                        </div>
                      )}
                    </div>
                    {gradient === "linear" && <GradientAngleControl disabled={!gradientUsable} />}
                    {gradient !== "linear" && driftOn && (
                      <GradientSpeedControl disabled={!gradientUsable} />
                    )}
                    <GradientGrainControl disabled={!gradientUsable} />
                  </>
                )}
              </Card>
              )}
            </>
          )}

          {tab === "effects" && !effectsHidden && (
            <>
              <Card
                icon="layers"
                title={t.glassBlur}
                tip={t.glassTip}
                tipLabel={t.aboutGlass}
                control={<GlassToggle disabled={glassLocked} />}
                off={liteOn || glassLocked}
              >
                {glassLocked ? (
                  <p className="cz-note cz-note--flush">{gt.themeLockedNote}</p>
                ) : (
                  glassOn && <GlassTintControl disabled={liteOn} />
                )}
              </Card>
              {skyOn && <Card
                icon={skyIcon}
                title={starT.stars}
                tip={starT.starsTip}
                tipLabel={starT.aboutStars}
                control={<StarToggle />}
                off={liteOn}
              >
                {starsOn && <StarRateControl disabled={liteOn} />}
              </Card>}
              <Card
                icon="playDotted"
                title={et.title}
                control={<><Icon name="shuffle" size={16} className="cz-card-control-icon" /><EntranceShuffleToggle disabled={liteOn || entranceLocked} /></>}
              >
                <EntranceStyleControl disabled={liteOn} locked={entranceLocked} />
              </Card>
              {liteOn && <p className="cz-note">{ct.liteNote}</p>}
            </>
          )}

          {tab === "identity" && !shapesHidden && (
            <>
              <Card
                icon="shapeRounded"
                title={t.huBarShape}
                control={<ShapeControl />}
              >
                {forcedShape && <p className="cz-note cz-note--flush">{lookT.shapeNote}</p>}
              </Card>
              <Card icon="borderAll" title={boxToneT.title} control={<BoxToneControl />} />
              <Card icon="image" title={t.logo}>
                <LogoSwitch />
              </Card>
            </>
          )}
        </div>
      </div>

      <div className="cz-foot">
        <button type="button" className="btn" onClick={onClose}>
          {t.close}
        </button>
      </div>
      </div>
    </div>
  );
}
