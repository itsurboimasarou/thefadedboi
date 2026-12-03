import { useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "../ui/Icons";
import StatusClock from "../widgets/StatusClock";
import StatusBadge from "../widgets/StatusBadge";
import PerfIndicator from "../widgets/PerfIndicator";
import NowPlaying from "../widgets/NowPlaying";
import LangSwitch from "../controls/LangSwitch";
import { useDock } from "../controls/HuBarDock";
import { usePinned } from "../controls/HuBarPinned";
import { useNavAlign } from "../controls/NavAlign";
import { useShape } from "../controls/HuBarShape";
import HuBarTrigger from "./HuBarTrigger";
import useHuBarMeasure from "@/lib/functions/useHuBarMeasure";
import useHuBarAutoHide from "@/lib/functions/useHuBarAutoHide";
import { useCompact, useHuBarFit } from "@/lib/functions/useHuBarFit";
import useHuBarIndicator from "@/lib/functions/useHuBarIndicator";
import { navItems } from "@/lib/configs/nav.config";

const items = navItems.filter((i) => i.href !== "/");
import StackLink from "./StackLink";
import { useActiveApp, useWindows } from "./WindowManager";
import { useLang } from "../controls/LangSwitch";

const CLOSE_DELAY = 160;

export default function DualBar() {
  const lang = useLang();
  const pathname = useActiveApp();
  const { isOpen } = useWindows();
  const dock = useDock();
  const pinned = usePinned();
  const navAlign = useNavAlign();
  const shape = useShape();
  const compact = useCompact();
  const effectiveDock = compact ? (dock === "bottom" ? "bottom" : "top") : dock;

  const vertical = effectiveDock === "left" || effectiveDock === "right";

  const railRef = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const indicator = useHuBarIndicator(startRef, pathname, vertical);
  useHuBarMeasure(railRef);
  useHuBarFit(railRef);
  const { hidden, touchMode, railHandlers, hotzoneHandlers } = useHuBarAutoHide(railRef, effectiveDock, pinned);

  const [navOpen, setNavOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovering = useRef(false);
  const cancelClose = () => {
    if (closeTimer.current !== null) { clearTimeout(closeTimer.current); closeTimer.current = null; }
  };
  const openNav = () => { cancelClose(); setNavOpen(true); };
  const closeNav = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setNavOpen(false), CLOSE_DELAY);
  };
  useEffect(() => cancelClose, []);

  const revealed = navOpen || touchMode;

  const className = [
    "hubar",
    "hubar--dual",
    `hubar--nav-${navAlign}`,
    `hubar--${effectiveDock}`,
    `hubar--${shape}`,
    hidden && "hubar--hidden",
    pinned && "hubar--pinned",
  ].filter(Boolean).join(" ");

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
          className={`hubar-group hubar-group--start hubar-block hubar-block--start${revealed ? " hubar-block--open" : ""}`}
          ref={startRef}
          onMouseEnter={() => { hovering.current = true; openNav(); }}
          onMouseLeave={() => { hovering.current = false; closeNav(); }}
          onFocus={(e) => { if (e.target.matches(":focus-visible")) openNav(); }}
          onBlur={() => { if (!hovering.current) closeNav(); }}
        >
          <HuBarTrigger />
          <div className="hubar-reveal" style={{ "--nav-n": items.length } as CSSProperties}>
            <span className="hubar-divider" aria-hidden="true" style={{ "--i": 0 } as CSSProperties} />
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
                style={{ "--i": i + 1 } as CSSProperties}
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
          </div>
        </div>
        <div className="hubar-group hubar-group--end hubar-block hubar-block--end">
          <StatusBadge tip={vertical} />
          <PerfIndicator variant="icon" />
          <NowPlaying />
          <StatusClock />
          <LangSwitch />
        </div>
      </nav>
    </>
  );
}
