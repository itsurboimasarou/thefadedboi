import { useEffect } from "react";
import AppWindow from "@/components/layout/AppWindow";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import { useLang } from "@/components/controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { serverAppUi as ui } from "@/lib/ui-strings";
import { useScreen } from "@/lib/screens";
import { useDesktopUi, type ServerApp } from "@/lib/functions/useServerApps";

export default function ServerAppPage({ app }: { app: ServerApp }) {
  const lang = useLang();
  const t = useLocalized(ui);
  const desktop = useDesktopUi();
  const blocked = app.desktopOnly && desktop === false;
  const { Screen, failed } = useScreen(app.entry, app.css);

  useEffect(() => {
    if (app.kind !== "server") return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [app.kind]);

  const heading = (app.heading ?? app.label)[lang];

  return (
    <AppWindow app={app.href} heading={heading} wide={app.wide} expandable={app.expandable}>
      {blocked ? (
        <Box icon="caution" title={t.desktopOnlyTitle}>
          <p>{t.desktopOnly}</p>
        </Box>
      ) : failed ? (
        <Box icon="caution" title={heading}>
          <p>{t.loadFailed}</p>
        </Box>
      ) : (
        Screen && (!app.desktopOnly || desktop) && <Screen lang={lang} Box={Box} Icon={Icon} {...app.props} />
      )}
    </AppWindow>
  );
}
