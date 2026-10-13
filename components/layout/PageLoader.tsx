import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { EntranceMark, MIN_SHOWN, markOutMs } from "./EntranceLoader";
import { useEntranceLoader } from "../controls/EntranceStyle";
import { useLiteMode } from "../controls/LiteMode";
import { isStackNavigating } from "./PageStackTransition";

export default function PageLoader() {
  const router = useRouter();
  const [phase, setPhase] = useState<"off" | "in" | "out">("off");
  const logo = useEntranceLoader();
  const lite = useLiteMode();
  const asLogo = logo && !lite;
  const live = useRef(asLogo);
  live.current = asLogo;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let shownAt = 0;
    const wait = (fn: () => void, ms: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
    const start = () => {
      if (live.current && isStackNavigating()) return;
      wait(() => {
        shownAt = performance.now();
        setPhase("in");
      }, 150);
    };
    const done = () => {
      if (timer) clearTimeout(timer);
      timer = null;
      if (!shownAt || !live.current) {
        shownAt = 0;
        setPhase("off");
        return;
      }
      const left = Math.max(0, MIN_SHOWN - (performance.now() - shownAt));
      shownAt = 0;
      wait(() => {
        setPhase("out");
        wait(() => setPhase("off"), markOutMs() + 200);
      }, left);
    };

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", done);
    router.events.on("routeChangeError", done);
    return () => {
      if (timer) clearTimeout(timer);
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", done);
      router.events.off("routeChangeError", done);
    };
  }, [router.events]);

  if (phase === "off") return null;

  if (asLogo) {
    return (
      <div className={`page-loading${phase === "out" ? " mark-out" : ""}`} role="status" aria-live="polite">
        <EntranceMark />
        <span className="sr-only">Loading page…</span>
      </div>
    );
  }

  return (
    <div className="page-progress" role="status" aria-live="polite">
      <span className="page-progress-bar page-progress-bar--primary" aria-hidden="true" />
      <span className="page-progress-bar page-progress-bar--secondary" aria-hidden="true" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
