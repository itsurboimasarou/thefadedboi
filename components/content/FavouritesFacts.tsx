import { useId, useState, type CSSProperties } from "react";
import { details as detailsConfig, detailsFacts } from "@/lib/configs/details.config";
import { useLocalized } from "@/lib/i18n";
import { aboutPageUi as ui } from "@/lib/ui-strings";
import Box from "@/components/layout/Box";
import Icon from "@/components/ui/Icons";
import Favourites from "@/components/content/Favourites";
import LiveAge from "@/components/widgets/LiveAge";

type Tab = "favourites" | "facts";

const TABS: { key: Tab; icon: string }[] = [
  { key: "favourites", icon: "heart" },
  { key: "facts", icon: "info" },
];

export default function FavouritesFacts() {
  const details = useLocalized(detailsConfig);
  const t = useLocalized(ui);
  const [tab, setTab] = useState<Tab>("favourites");
  const id = useId();
  const index = TABS.findIndex((x) => x.key === tab);

  const facts = [
    { icon: "cake", label: t.birthday, value: <LiveAge birthday={detailsFacts.birthday} /> },
    { icon: "target", label: t.alias, value: detailsFacts.alias },
    { icon: "briefcase", label: t.currently, value: details.facts.currently },
    { icon: "pin", label: t.location, value: details.facts.location },
  ];

  const control = (
    <div
      className="box-switch"
      role="tablist"
      aria-label={t.favouritesAndFacts}
      style={{ "--i": index, "--n": TABS.length } as CSSProperties}
    >
      {TABS.map(({ key, icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          id={`${id}-${key}`}
          aria-selected={tab === key}
          aria-controls={`${id}-panel`}
          className={`box-switch-tab${tab === key ? " box-switch-tab--on" : ""}`}
          onClick={() => setTab(key)}
        >
          <Icon name={icon} size={15} />
          {t[key]}
        </button>
      ))}
    </div>
  );

  return (
    <Box icon="heart" title={t.favouritesAndFacts} control={control} collapsible={false}>
      <div
        key={tab}
        className="box-panel"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${tab}`}
      >
        {tab === "favourites" ? (
          <Favourites likes={details.likes} />
        ) : (
          <dl className="fact-grid">
            {facts.map((f) => (
              <div key={f.icon}>
                <dt><Icon name={f.icon} size={15} />{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Box>
  );
}
