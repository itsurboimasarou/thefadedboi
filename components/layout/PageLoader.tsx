import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { EntranceMark } from "./EntranceLoader";
import { useEntranceLoader } from "../controls/EntranceStyle";
import { useLiteMode } from "../controls/LiteMode";

export default function PageLoader() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const logo = useEntranceLoader();
  const lite = useLiteMode();

  useEffect(() => {
    let delay: ReturnType<typeof setTimeout> | null = null;
    const start = () => {
      if (delay) clearTimeout(delay);
      delay = setTimeout(() => setLoading(true), 150);
    };
    const done = () => {
      if (delay) {
        clearTimeout(delay);
        delay = null;
      }
      setLoading(false);
    };

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", done);
    router.events.on("routeChangeError", done);
    return () => {
      if (delay) clearTimeout(delay);
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", done);
      router.events.off("routeChangeError", done);
    };
  }, [router.events]);

  if (!loading) return null;

  if (logo && !lite) {
    return (
      <div className="page-loading" role="status" aria-live="polite">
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
