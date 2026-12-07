import Head from "next/head";
import type { GetServerSideProps } from "next";
import { ServerAppView } from "@thefadedboi/photograph/apps";
import { serverAppFor } from "@thefadedboi/photograph/server";
import AppWindow from "@/components/layout/AppWindow";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import { useLang } from "@/components/controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { serverAppUi as ui } from "@/lib/ui-strings";
import { firebaseClient } from "@/lib/configs/firebase.config";
import { useDesktopUi, type ServerApp } from "@/lib/functions/useServerApps";

interface Props {
  app: ServerApp;
  serverApps: ServerApp[];
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, params }) => {
  const { app, apps } = serverAppFor(req, typeof params?.app === "string" ? params.app : null);
  return app ? { props: { app, serverApps: apps } } : { notFound: true };
};

export default function ServerAppPage({ app }: Props) {
  const lang = useLang();
  const t = useLocalized(ui);
  const desktop = useDesktopUi();
  const blocked = app.desktopOnly && desktop === false;
  return (
    <AppWindow app={app.href} heading={app.label[lang]} wide={app.wide} expandable={app.expandable}>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      {blocked ? (
        <Box icon="caution" title={t.desktopOnlyTitle}>
          <p>{t.desktopOnly}</p>
        </Box>
      ) : (
        (!app.desktopOnly || desktop) && (
          <ServerAppView href={app.href} lang={lang} Box={Box} Icon={Icon} firebase={firebaseClient} devAuth={process.env.NODE_ENV === "development"} />
        )
      )}
    </AppWindow>
  );
}
