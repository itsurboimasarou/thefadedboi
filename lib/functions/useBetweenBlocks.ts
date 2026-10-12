import { useEffect, useState } from "react";
import { useBarMode } from "@/components/controls/BarMode";
import { useDock } from "@/components/controls/HuBarDock";
import { useCompact } from "./useHuBarFit";

const GAP = 16;

export default function useBetweenBlocks(el: HTMLElement | null, edge: "top" | "bottom") {
  const barMode = useBarMode();
  const dock = useDock();
  const compact = useCompact();
  const active = barMode === "split" && dock === edge && !compact;
  const [between, setBetween] = useState(false);

  useEffect(() => {
    if (!el || !active) return setBetween(false);
    const start = document.querySelector(".hubar--dual .hubar-block--start");
    const end = document.querySelector(".hubar--dual .hubar-block--end");
    if (!start || !end) return setBetween(false);

    let queued = 0;
    const check = () => {
      queued = 0;
      const r = el.getBoundingClientRect();
      const a = start.getBoundingClientRect();
      const b = end.getBoundingClientRect();
      const [left, right] = a.left <= b.left ? [a, b] : [b, a];
      setBetween(left.right + GAP <= r.left && r.right + GAP <= right.left);
    };
    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(check);
    };

    check();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    ro.observe(start);
    ro.observe(end);
    window.addEventListener("resize", schedule);
    return () => {
      if (queued) cancelAnimationFrame(queued);
      ro.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [el, active]);

  return between;
}
