import { ServicesApp } from "@thefadedboi/photograph";
import AppWindow from "@/components/layout/AppWindow";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import { useLang } from "@/components/controls/LangSwitch";
import { useLocalized } from "@/lib/i18n";
import { servicesPageUi as ui } from "@/lib/ui-strings";
import { appCheckKey, firebaseClient as firebase } from "@/lib/configs/firebase.config";

const devAuth = !firebase && import.meta.env.DEV;

export default function PhotographPage() {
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
