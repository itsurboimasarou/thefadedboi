import { useEffect } from "react";
import { ServerAppView } from "@thefadedboi/photograph/apps";
import AppWindow from "@/components/layout/AppWindow";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import { useLang } from "@/components/controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { serverAppUi as ui } from "@/lib/ui-strings";
import { firebaseClient } from "@/lib/configs/firebase.config";
import { useDesktopUi, type ServerApp } from "@/lib/functions/useServerApps";

export default function ServerAppPage({ app }: { app: ServerApp }) {
  const lang = useLang();
  const t = useLocalized(ui);
  const desktop = useDesktopUi();
  const blocked = app.desktopOnly && desktop === false;

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  return (
    <AppWindow app={app.href} heading={app.label[lang]} wide={app.wide} expandable={app.expandable}>
      {blocked ? (
        <Box icon="caution" title={t.desktopOnlyTitle}>
          <p>{t.desktopOnly}</p>
        </Box>
      ) : (
        (!app.desktopOnly || desktop) && (
          <ServerAppView
            href={app.href}
            lang={lang}
            Box={Box}
            Icon={Icon}
            firebase={firebaseClient}
            devAuth={import.meta.env.DEV}
          />
        )
      )}
    </AppWindow>
  );
}
