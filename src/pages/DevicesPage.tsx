import { useEffect, useState } from "react";
import Icon, { CoreGlyph, specIconFor } from "@/components/ui/Icons";

const deviceImage = (file: string) => `https://cdn.thefadedboi.me/devices/${encodeURIComponent(file)}`;
import Box from "@/components/layout/Box";
import AppWindow from "@/components/layout/AppWindow";
import AppLoadError from "@/components/ui/AppLoadError";
import useSectionSpy from "@/lib/functions/useSectionSpy";
import type { DeviceItem, DeviceSection } from "@/lib/types";
import { cacheDevicesData, fetchDevicesData } from "@/src/routes";
import { useLocalized } from "@/lib/i18n";
import { devicesPageUi as ui } from "@/lib/ui-strings";
import { useLang } from "@/components/controls/LangSwitch";

const chevron = <CoreGlyph name="chevronDown" weight="Filled" className="chev" size={18} />;

function SpecDropdown({ item }: { item: DeviceItem }) {
  const lang = useLang();
  return (
    <details className="spec-item" open>
      <summary>
        <span>
          {item.tag && <span className="spec-tag">{item.tag}</span>}
          <h3 style={{ display: "inline" }}>{item.name}</h3>
        </span>
        {chevron}
      </summary>
      <div className="spec-body">
        {item.image && (
          <img src={deviceImage(item.image)} alt={item.name} className="spec-photo" loading="lazy" />
        )}
        <dl className="spec-list">
          {(item.specs ?? []).map((s) => (
            <div key={s.label.en}>
              <dt><Icon name={specIconFor(s.label.en, s.value)} size={15} />{s.label[lang]}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

const SECTION_ICONS: Record<string, string> = { gear: "devices3" };

function CollectionCard({ item }: { item: DeviceItem }) {
  const lang = useLang();
  return (
    <article className="gear-card collection-card">
      {item.image ? (
        <img src={deviceImage(item.image)} alt={item.name} className="collection-photo" loading="lazy" />
      ) : (
        <span className="collection-photo collection-photo--placeholder" aria-hidden="true">
          <Icon name={item.icon ?? "collection"} size={30} />
        </span>
      )}
      <div className="collection-info">
        {(item.tag || item.year) && (
          <p className="collection-meta">
            {item.tag && <span className="spec-tag">{item.tag}</span>}
            {item.year && <span className="collection-year">{item.year}</span>}
          </p>
        )}
        <h3>{item.name}</h3>
        {item.detail && <p>{item.detail[lang]}</p>}
      </div>
    </article>
  );
}

const sectionId = (category: string) => `devices-${category}`;

export default function DevicesPage({
  devices: initialDevices = [],
  loadError: initialLoadError = false,
}: {
  devices?: DeviceSection[];
  loadError?: boolean;
}) {
  const [devices, setDevices] = useState(initialDevices);
  const [loadError, setLoadError] = useState(initialLoadError);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    setDevices(initialDevices);
    setLoadError(initialLoadError);
  }, [initialDevices, initialLoadError]);

  const retryLoad = () => {
    if (retrying) return;
    setRetrying(true);
    void fetchDevicesData().then((next) => {
      setRetrying(false);
      if (!next) {
        setLoadError(true);
        return;
      }
      setDevices(next);
      setLoadError(false);
      void cacheDevicesData(next);
    });
  };

  const t = useLocalized(ui);
  const lang = useLang();
  const ids = devices.map((g) => sectionId(g.category));
  const [current, go] = useSectionSpy(ids);

  return (
    <AppWindow app="/devices" heading={t.heading} description={<p>{t.description}</p>}>
      {loadError ? (
        <AppLoadError onRetry={retryLoad} retrying={retrying} />
      ) : (
        <>
          {devices.length > 1 && (
            <Box variant="menu" icon="list" title={t.categories}>
              {devices.map((group) => {
                const id = sectionId(group.category);
                return (
                  <a
                    key={group.category}
                    href={`#${id}`}
                    className="box-menu-item"
                    aria-current={current === id ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      go(id);
                    }}
                  >
                    <Icon name={SECTION_ICONS[group.category] ?? group.category} size={18} />
                    <span>{group.categoryName[lang]}</span>
                    <span className="box-menu-count">{group.items.length}</span>
                  </a>
                );
              })}
            </Box>
          )}

          {devices.map((group) => (
            <Box
              key={group.category}
              id={sectionId(group.category)}
              icon={SECTION_ICONS[group.category] ?? group.category}
              title={group.categoryName[lang]}
            >
              {group.description && <p className="collection-desc">{group.description[lang]}</p>}
              {group.layout === "collection" ? (
                <div className="collection-grid">
                  {group.items.map((item) => (
                    <CollectionCard key={item.name} item={item} />
                  ))}
                </div>
              ) : group.items.some((i) => i.specs) ? (
                group.items.map((item) => <SpecDropdown key={item.name} item={item} />)
              ) : (
                <div className="grid grid--2">
                  {group.items.map((item) => (
                    <div key={item.name} className="gear-card">
                      <Icon name={item.icon ?? "devices3"} size={26} />
                      <div>
                        <h3>{item.name}</h3>
                        <p>{item.detail?.[lang]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Box>
          ))}
        </>
      )}
    </AppWindow>
  );
}
