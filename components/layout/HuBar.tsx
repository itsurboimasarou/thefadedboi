import { useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "../ui/Icons";
import StatusClock from "../widgets/StatusClock";
import StatusBadge from "../widgets/StatusBadge";
import PerfIndicator from "../widgets/PerfIndicator";
import NowPlaying from "../widgets/NowPlaying";
import LangSwitch, { useLang } from "../controls/LangSwitch";
import { useDock } from "../controls/HuBarDock";
import { usePinned } from "../controls/HuBarPinned";
import { useNavAlign } from "../controls/NavAlign";
import { useShape } from "../controls/HuBarShape";
import HuBarTrigger from "./HuBarTrigger";
import useHuBarMeasure from "@/lib/functions/useHuBarMeasure";
import useHuBarAutoHide from "@/lib/functions/useHuBarAutoHide";
import { useCompact, useHuBarFit } from "@/lib/functions/useHuBarFit";
import useHuBarIndicator from "@/lib/functions/useHuBarIndicator";
import useBarGestures from "@/lib/functions/useBarGestures";
import { useLocalized } from "@/lib/i18n";
import { launcherUi } from "@/lib/ui-strings";
import { navItems } from "@/lib/configs/nav.config";
import StackLink from "./StackLink";
import { openSwitcher } from "@/lib/panels";
import { useActiveApp, useWindows } from "./WindowManager";

const items = navItems.filter((i) => i.href !== "/");
const CLOSE_DELAY = 160;

export default function HuBar({ split = false }: { split?: boolean }) {
  const lang = useLang();
  const pathname = useActiveApp();
  const { isOpen, showDesktop, desktopShown } = useWindows();
  const lt = useLocalized(launcherUi);
  const dock = useDock();
  const pinned = usePinned();
  const navAlign = useNavAlign();
  const shape = useShape();
  const compact = useCompact();
  const effectiveDock = compact ? (dock === "bottom" ? "bottom" : "top") : dock;

  const vertical = effectiveDock === "left" || effectiveDock === "right";

  const railRef = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const indicator = useHuBarIndicator(startRef, pathname, vertical, split);
  useHuBarMeasure(railRef);
  useHuBarFit(railRef);
  const { hidden, touchMode, railHandlers, hotzoneHandlers } = useHuBarAutoHide(effectiveDock, pinned);
  useBarGestures(railRef, effectiveDock, compact, { home: () => showDesktop(false), hold: openSwitcher });
  const desktopLabel = desktopShown ? lt.restoreWindows : lt.showDesktop;

  const [navOpen, setNavOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovering = useRef(false);
  const cancelClose = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openNav = () => {
    cancelClose();
    setNavOpen(true);
  };
  const closeNav = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setNavOpen(false), CLOSE_DELAY);
  };
  useEffect(() => {
    if (!split) {
      cancelClose();
      hovering.current = false;
      setNavOpen(false);
    }
    return cancelClose;
  }, [split]);

  const revealed = navOpen || touchMode;

  const className = [
    "hubar",
    split && "hubar--dual",
    `hubar--nav-${navAlign}`,
    `hubar--${effectiveDock}`,
    `hubar--${shape}`,
    hidden && "hubar--hidden",
    pinned && "hubar--pinned",
  ].filter(Boolean).join(" ");

  const startClassName = split
    ? `hubar-group hubar-group--start hubar-block hubar-block--start${revealed ? " hubar-block--open" : ""}`
    : "hubar-group hubar-group--start";

  const navContent = (
    <>
      <span
        className="hubar-divider"
        aria-hidden="true"
        style={split ? ({ "--i": 0 } as CSSProperties) : undefined}
      />
      {items.map((item, i) => (
        <StackLink
          key={item.href}
          href={item.href}
          className="hubar-item"
          aria-current={pathname === item.href ? "page" : undefined}
          data-running={isOpen(item.href) ? "" : undefined}
          toggle
          aria-label={item.label[lang]}
          data-tip={item.label[lang]}
          style={split ? ({ "--i": i + 1 } as CSSProperties) : undefined}
        >
          <Icon name={item.icon} size={22} weight={pathname === item.href ? "Filled" : "Regular"} />
        </StackLink>
      ))}
      <span
        className={[
          "hubar-indicator",
          indicator && "hubar-indicator--on",
          indicator?.jump && "hubar-indicator--instant",
        ].filter(Boolean).join(" ")}
        aria-hidden="true"
        style={indicator ? ({
          "--ind-center": `${indicator.center}px`,
          "--ind-size": `${indicator.size}px`,
        } as CSSProperties) : undefined}
      />
    </>
  );

  return (
    <>
      {!touchMode && (
        <div
          className={`hubar-hotzone hubar-hotzone--${effectiveDock}`}
          aria-hidden="true"
          {...hotzoneHandlers}
        />
      )}
      <nav ref={railRef} className={className} aria-label="Primary" {...railHandlers}>
        <div
          className={startClassName}
          ref={startRef}
          onMouseEnter={split ? () => { hovering.current = true; openNav(); } : undefined}
          onMouseLeave={split ? () => { hovering.current = false; closeNav(); } : undefined}
          onFocus={split ? (e) => { if (e.target.matches(":focus-visible")) openNav(); } : undefined}
          onBlur={split ? () => { if (!hovering.current) closeNav(); } : undefined}
        >
          <HuBarTrigger />
          {split ? (
            <div className="hubar-reveal" style={{ "--nav-n": items.length } as CSSProperties}>
              {navContent}
            </div>
          ) : (
            navContent
          )}
        </div>
        <div className={`hubar-group hubar-group--end${split ? " hubar-block hubar-block--end" : ""}`}>
          <StatusBadge tip={vertical} />
          <PerfIndicator variant="icon" />
          <NowPlaying />
          <StatusClock />
          <LangSwitch />
          <button
            type="button"
            className="hubar-desktop"
            aria-pressed={desktopShown}
            aria-label={desktopLabel}
            data-tip={desktopLabel}
            onClick={() => showDesktop()}
          />
        </div>
      </nav>
    </>
  );
}
