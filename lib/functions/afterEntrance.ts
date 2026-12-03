export function afterEntrance(run: () => void): () => void {
  const clear = () => {
    const e = document.querySelector(".entrance");
    return !e || e.classList.contains("entrance--out");
  };
  if (clear()) {
    run();
    return () => {};
  }
  const mo = new MutationObserver(() => {
    if (!clear()) return;
    mo.disconnect();
    run();
  });
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
