import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Icon from "../ui/Icons";
import ThemeToggle, { AutoThemeToggle } from "../controls/ThemeToggle";
import { useLiteMode } from "../controls/LiteMode";
import StarToggle, { StarRateControl, useStars } from "../controls/StarMode";
import GlassToggle, { GlassTintControl, useGlass } from "../controls/GlassMode";
import { useBarMode } from "../controls/BarMode";
import ShapeControl from "../controls/HuBarShape";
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
import PerfIndicator from "../widgets/PerfIndicator";
import { useInert } from "@/lib/functions/useInert";
import { displayZoom, usePanelFit } from "@/lib/functions/usePanelFit";
import { usePanelSwipe } from "@/lib/functions/usePanelSwipe";
import { useLocalized } from "@/lib/i18n";
import { controlPanelUi as ui, customPanelUi, accentBgUi, barModeUi, starsUi, prsmUi, entranceUi } from "@/lib/ui-strings";

const BACKDROPS: BackdropChoice[] = ["none", "gradient", "luminated"];

const backdropIcons: Record<BackdropChoice, string> = {
  none: "slash",
  gradient: "gradient",
  luminated: "luminated",
};

type Tab = "theme" | "backdrop" | "effects" | "identity";

const TABS: { key: Tab; icon: string }[] = [
  { key: "theme", icon: "paintbrush" },
  { key: "effects", icon: "spark" },
  { key: "backdrop", icon: "image" },
  { key: "identity", icon: "star4" },
];

const MIN_HEIGHT = 420;

function Card({
  icon,
  title,
  tip,
  tipLabel,
  control,
  off,
  children,
}: {
  icon: string;
  title: string;
  tip?: string;
  tipLabel?: string;
  control?: ReactNode;
  off?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={`cz-card${off ? " cz-card--off" : ""}`}>
      <div className="cz-card-head">
        <span className="cz-card-icon" aria-hidden="true">
          <Icon name={icon} size={15} />
        </span>
        <h3 className="cz-card-title">{title}</h3>
        {tip && (
          <span className="info-tip" tabIndex={0} aria-label={tipLabel} data-tip={tip}>
            <Icon name="info" size={17} />
          </span>
        )}
        {control && <div className="cz-card-control">{control}</div>}
      </div>
      {children && <div className="cz-card-body">{children}</div>}
    </section>
  );
}

export default function CustomPanel({
  open,
  onClose,
  onBack,
  dragProgress,
  setDragProgress,
  switching,
}: {
  open: boolean;
  onClose: () => void;
  onBack: () => void;
  dragProgress: number | null;
  setDragProgress: (p: number | null) => void;
  switching: boolean;
}) {
  const t = useLocalized(ui);
  const ct = useLocalized(customPanelUi);
  const et = useLocalized(entranceUi);
  const bgT = useLocalized(accentBgUi);
  const barT = useLocalized(barModeUi);
  const starT = useLocalized(starsUi);
  const [tab, setTab] = useState<Tab>("theme");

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
  const split = useBarMode() === "split";
  const glassOn = useGlass() !== "off";
  const starsOn = useStars();

  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useInert(panelRef, !open);
  usePanelFit(panelRef, bodyRef, MIN_HEIGHT, displayZoom);

  const swipe = usePanelSwipe({
    panelRef,
    enabled: open,
    direction: "left",
    invert: true,
    dragProgress,
    setDragProgress,
    onCommit: onBack,
  });

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [tab, open]);

  const tabLabels: Record<Tab, string> = {
    theme: ct.tabTheme,
    backdrop: ct.tabBackdrop,
    effects: ct.tabEffects,
    identity: ct.tabIdentity,
  };
  const tabIndex = TABS.findIndex((x) => x.key === tab);

  return (
    <div
      id="custom-panel"
      ref={panelRef}
      className={`control-panel custom-panel${open ? " control-panel--open" : ""}${dragProgress !== null ? " control-panel--dragging" : ""}${switching ? " panel-switching" : ""}`}
      style={dragProgress !== null ? {
        transform: `translateX(calc(${(1 - dragProgress) * 100}% + ${(1 - dragProgress) * 16}px))`,
        opacity: dragProgress,
      } : undefined}
      role="dialog"
      aria-label={ct.title}
      {...swipe}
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

      <div
        className="cz-tabs"
        role="tablist"
        aria-label={ct.title}
        style={{ "--cz-tab": tabIndex, "--cz-tabs": TABS.length } as CSSProperties}
      >
        {TABS.map(({ key, icon }) => (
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
          {tab === "theme" && (
            <>
              <Card
                icon="shirt"
                title={t.appearance}
                tip={t.appearanceTip}
                tipLabel={t.aboutAppearance}
                control={<><ThemeToggle /><AutoThemeToggle /></>}
              />
              <Card icon="layers" title={t.colorSets}>
                <AccentSetSwitch />
              </Card>
              <Card icon="paintbrush" title={t.accentColor}>
                <AccentSwitch />
              </Card>
            </>
          )}

          {tab === "backdrop" && (
            <>
              <Card icon="image" title={t.backdrop} tip={t.backdropTip} tipLabel={t.aboutBackdrop}>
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
                    <span className="cz-pair-name">{it.style}</span>
                  </div>
                  <PrsmStyleSelect />
                  {prsmStyle === "cursor" && (
                    <div className="cz-sub">
                      <span className="cz-pair-name">{it.follow}</span>
                      <PrsmFollowSelect />
                      <PrsmSizeControl />
                    </div>
                  )}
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
                      {prsmMusicStyle === "spectrum" && (
                        <div className="cz-row">
                          <span className="cz-pair-name">{it.musicDir}</span>
                          <PrsmMusicDirControl />
                        </div>
                      )}
                    </div>
                  )}
                  <PrsmDimControl />
                  <PrsmLightControl />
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

          {tab === "effects" && (
            <>
              <Card
                icon="display"
                title={t.glassBlur}
                tip={t.glassTip}
                tipLabel={t.aboutGlass}
                control={<GlassToggle />}
                off={liteOn}
              >
                {glassOn && <GlassTintControl disabled={liteOn} />}
              </Card>
              <Card
                icon="startrail"
                title={starT.stars}
                tip={starT.starsTip}
                tipLabel={starT.aboutStars}
                control={<StarToggle />}
                off={liteOn}
              >
                {starsOn && <StarRateControl disabled={liteOn} />}
              </Card>
              {liteOn && <p className="cz-note">{ct.liteNote}</p>}
            </>
          )}

          {tab === "identity" && (
            <>
              <Card
                icon="shapeRounded"
                title={split ? barT.shape : t.huBarShape}
                control={<ShapeControl />}
              />
              <Card icon="image" title={t.logo}>
                <LogoSwitch />
              </Card>
              <Card
                icon="play"
                title={et.title}
                control={<><Icon name="shuffle" size={16} className="cz-card-control-icon" /><EntranceShuffleToggle disabled={liteOn} /></>}
              >
                <EntranceStyleControl disabled={liteOn} />
              </Card>
            </>
          )}
        </div>
      </div>

      <p className="panel-swipe-hint">{ct.swipeHint}</p>
    </div>
  );
}
