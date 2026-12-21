import { useEffect, useMemo, useRef, type CSSProperties } from "react";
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
import { useNavItems, useServerApps } from "@/lib/functions/useServerApps";
import { useLocalized } from "@/lib/i18n";
import { launcherUi } from "@/lib/ui-strings";
import type { NavItem } from "@/lib/configs/nav.config";
import { useLook } from "@/lib/look";
import { motionMode } from "@/lib/motion";
import StackLink from "./StackLink";
import { useActiveApp, useWindows } from "./WindowManager";

const AERO_PEEK_DELAY = 380;

export default function HuBar({ split = false }: { split?: boolean }) {
  const lang = useLang();
  const look = useLook();
  const cyberBar = look === "cyber";
  const dual = !cyberBar && split;
  const pathname = useActiveApp();
  const { wins, showDesktop, desktopShown } = useWindows();
  const lt = useLocalized(launcherUi);
  const dock = useDock();
  const pinned = usePinned();
  const navAlign = useNavAlign();
  const shape = useShape();
  const compact = useCompact();
  const effectiveDock = compact ? (dock === "bottom" ? "bottom" : "top") : dock;

  const vertical = effectiveDock === "left" || effectiveDock === "right";

  const nav = useNavItems();
  const itemsByHref = useMemo(() => new Map(nav.filter((i) => i.href !== "/").map((i) => [i.href, i])), [nav]);
  const openItems = wins
    .filter((w) => !w.closing)
    .map((w) => itemsByHref.get(w.href))
    .filter((i): i is NavItem => !!i);
  const hasOpen = openItems.length > 0;
  const serverApps = useServerApps();
  const running = new Set(wins.filter((w) => !w.closing).map((w) => w.href));
  const openKey = openItems.map((i) => i.href).join(",");

  const railRef = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const peekTimer = useRef<number | undefined>(undefined);
  const indicator = useHuBarIndicator(startRef, pathname, vertical, dual, openKey);
  useHuBarMeasure(railRef);
  useHuBarFit(railRef);
  const { hidden, touchMode, railHandlers, hotzoneHandlers } = useHuBarAutoHide(effectiveDock, pinned);
  useBarGestures(railRef, effectiveDock, compact, () => showDesktop(false));
  const desktopLabel = desktopShown ? lt.restoreWindows : lt.showDesktop;
  const hasVisibleWin = wins.some((w) => !w.minimized && !w.closing);

  const clearPeek = () => {
    if (peekTimer.current !== undefined) {
      window.clearTimeout(peekTimer.current);
      peekTimer.current = undefined;
    }
    document.documentElement.classList.remove("aero-peek");
  };

  const startPeek = () => {
    if (look !== "cyber" || compact || desktopShown) return;
    if (!hasVisibleWin && !document.querySelector(".sys-window")) return;
    const mode = motionMode();
    if (mode === "off" || mode === "basic" || document.documentElement.classList.contains("lite-mode")) return;
    clearPeek();
    peekTimer.current = window.setTimeout(() => {
      peekTimer.current = undefined;
      document.documentElement.classList.add("aero-peek");
    }, AERO_PEEK_DELAY);
  };

  useEffect(() => {
    if (look !== "cyber" || compact || desktopShown) clearPeek();
  }, [look, compact, desktopShown]);

  useEffect(() => clearPeek, []);

  const className = [
    "hubar",
    cyberBar && "hubar--cyber",
    dual && "hubar--dual",
    `hubar--nav-${navAlign}`,
    `hubar--${effectiveDock}`,
    !cyberBar && `hubar--${shape}`,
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
          className={`hubar-group hubar-group--start${dual ? " hubar-block hubar-block--start" : ""}`}
          ref={startRef}
        >
          <HuBarTrigger />
          {serverApps.map((item) => (
            <StackLink
              key={item.href}
              href={item.href}
              className="hubar-item hubar-item--backend"
              aria-current={pathname === item.href ? "page" : undefined}
              data-running={running.has(item.href) ? "" : undefined}
              toggle
              aria-label={item.label[lang]}
              data-tip={item.label[lang]}
            >
              <Icon name={item.icon} size={22} weight={pathname === item.href ? "Filled" : "Regular"} />
            </StackLink>
          ))}
          {hasOpen && (
            <>
              {!cyberBar && <span className="hubar-divider" aria-hidden="true" />}
              {openItems.map((item) => (
                <StackLink
                  key={item.href}
                  href={item.href}
                  className="hubar-item"
                  aria-current={pathname === item.href ? "page" : undefined}
                  data-running=""
                  toggle
                  aria-label={item.label[lang]}
                  data-tip={item.label[lang]}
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
          )}
        </div>
        <div className={`hubar-group hubar-group--end${dual ? " hubar-block hubar-block--end" : ""}`}>
          <StatusBadge tip={vertical} />
          {cyberBar && <LangSwitch variant="indicator" />}
          <PerfIndicator variant="icon" />
          <NowPlaying />
          <StatusClock />
          {!cyberBar && <LangSwitch />}
          <button
            type="button"
            className="hubar-desktop"
            aria-pressed={desktopShown}
            aria-label={desktopLabel}
            data-tip={desktopLabel}
            onMouseEnter={startPeek}
            onMouseLeave={clearPeek}
            onBlur={clearPeek}
            onClick={() => {
              clearPeek();
              showDesktop();
            }}
          />
        </div>
      </nav>
    </>
  );
}
