const SCROLLING = new Set(["auto", "scroll", "overlay"]);

function docScroller(): HTMLElement {
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

function windowOf(anchor?: Element | null): Element | null {
  return (
    anchor?.closest(".app-window") ??
    document.querySelector(".app-window--focused") ??
    document.querySelector(".app-window")
  );
}

export function appScroller(anchor?: Element | null): HTMLElement {
  const body = windowOf(anchor)?.querySelector<HTMLElement>(":scope > .app-body");
  if (body && SCROLLING.has(getComputedStyle(body).overflowY)) return body;
  return docScroller();
}

export function isDocScroller(el: Element): boolean {
  return el === document.scrollingElement || el === document.documentElement || el === document.body;
}

export function scrollerBox(el: HTMLElement = appScroller()): { top: number; bottom: number; height: number } {
  if (isDocScroller(el)) {
    const height = window.innerHeight;
    return { top: 0, bottom: height, height };
  }
  const r = el.getBoundingClientRect();
  const top = r.top + el.clientTop;
  return { top, bottom: top + el.clientHeight, height: el.clientHeight };
}

export function offsetWithin(target: Element, el: HTMLElement = appScroller(target)): number {
  return target.getBoundingClientRect().top - scrollerBox(el).top + el.scrollTop;
}

export function onAppScroll(
  handler: (scroller: HTMLElement) => void,
  anchor?: Element | null | (() => Element | null | undefined)
): () => void {
  const listener = (e: Event) => {
    const scroller = appScroller(typeof anchor === "function" ? anchor() : anchor);
    const target = e.target;
    if (target === document ? isDocScroller(scroller) : target === scroller) handler(scroller);
  };
  window.addEventListener("scroll", listener, { passive: true, capture: true });
  return () => window.removeEventListener("scroll", listener, { capture: true });
}
