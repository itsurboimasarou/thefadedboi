import { ServicesApp } from "@thefadedboi/photograph";
import AppWindow from "@/components/layout/AppWindow";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import { useLang } from "@/components/controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { servicesPageUi as ui } from "@/lib/ui-strings";
import { getChangelog } from "@/lib/changelog";
import { appCheckKey, firebaseClient as firebase } from "@/lib/configs/firebase.config";

export async function getStaticProps() {
  if (process.env.PHOTOGRAPH !== "on") return { notFound: true };
  return { props: { changelog: await getChangelog() }, revalidate: 300 };
}

const devAuth = !firebase && process.env.NODE_ENV === "development";

export default function Services() {
  const lang = useLang();
  const t = useLocalized(ui);
  return (
    <AppWindow app="/photograph" heading={t.heading}>
      <ServicesApp
        lang={lang}
        Box={Box}
        Icon={Icon}
        firebase={firebase}
        devAuth={devAuth}
        appCheckKey={appCheckKey}
      />
    </AppWindow>
  );
}
