import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ListBy } from "./ListBySelect";
import type { SortBy } from "./SortBySelect";
import GalleryFilterMenu from "./GalleryFilterMenu";
import Search from "../widgets/Search";
import { useAppOverlay } from "../layout/AppWindow";
import { useDock } from "../controls/HuBarDock";
import { useCompact } from "@/lib/functions/useHuBarFit";
import useHideOnScrollDown from "@/lib/functions/useHideOnScrollDown";
import useHorizontalScroller from "@/lib/functions/useHorizontalScroller";

export interface AlbumChip { key: string; label: string; count: number }

interface AlbumPillBarProps {
  chips: AlbumChip[];
  active: string;
  onSelect: (key: string) => void;
  years: number[];
  year: number | undefined;
  onYearChange: (y: number | undefined) => void;
  listBy: ListBy;
  onListByChange: (v: ListBy) => void;
  sortBy: SortBy;
  onSortByChange: (v: SortBy) => void;
  sortDisabled: boolean;
  query: string;
  onQueryChange: (v: string) => void;
}

export default function AlbumPillBar({
  chips,
  active,
  onSelect,
  years,
  year,
  onYearChange,
  listBy,
  onListByChange,
  sortBy,
  onSortByChange,
  sortDisabled,
  query,
  onQueryChange,
}: AlbumPillBarProps) {
  const overlay = useAppOverlay();
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  barRef.current = barEl;
  const scrolledAway = useHideOnScrollDown(true, barRef);
  const compact = useCompact();
  const [panelOpen, setPanelOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onPanel = (e: Event) => setPanelOpen((e as CustomEvent<string>).detail !== "none");
    window.addEventListener("control-panel-state", onPanel);
    return () => window.removeEventListener("control-panel-state", onPanel);
  }, []);
  const dock = useDock();
  const barAtBottom = compact || dock === "bottom";
  const hidden = barAtBottom && (scrolledAway || (panelOpen && compact));
  const { ref: chipScrollRef, overflow } = useHorizontalScroller([chips]);

  const bar = (
    <div
      ref={setBarEl}
      className={`gallery-pillbar${hidden ? " gallery-pillbar--hidden" : ""}`}
    >
      <div
        className="gallery-pillbar-scroll"
        ref={chipScrollRef}
        data-fade-left={overflow.left || undefined}
        data-fade-right={overflow.right || undefined}
      >
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`gallery-pill${active === c.key ? " gallery-pill--on" : ""}`}
            aria-pressed={active === c.key}
            onClick={() => onSelect(c.key)}
          >
            {c.label}
            <span className="gallery-pill-count">{c.count}</span>
          </button>
        ))}
      </div>
      <Search value={query} onChange={onQueryChange} />
      <GalleryFilterMenu
        listBy={listBy}
        onListByChange={onListByChange}
        sortBy={sortBy}
        onSortByChange={onSortByChange}
        sortDisabled={sortDisabled}
        years={years}
        year={year}
        onYearChange={onYearChange}
      />
    </div>
  );

  if (!mounted || !overlay) return null;
  return createPortal(bar, overlay);
}
