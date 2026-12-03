import { siteName } from "@/lib/configs/site.config";
import { details as detailsConfig, detailsAvatar } from "@/lib/configs/details.config";
import { contacts } from "@/lib/configs/contacts.config";
import { homeEyebrow } from "@/lib/configs/home.config";
import { useLocalized } from "@/lib/i18n";
import { aboutPageUi as ui } from "@/lib/ui-strings";
import type { LinkItem } from "@/lib/types";
import Icon from "@/components/ui/Icons";
import Box from "@/components/layout/Box";
import FavouritesFacts from "@/components/content/FavouritesFacts";
import { ContactIcon } from "@/components/contact/ContactIcon";
import Image from "next/image";
import { useEffect, useRef, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { getChangelog } from "@/lib/changelog";

export async function getStaticProps() {
  return { props: { changelog: await getChangelog() }, revalidate: 300 };
}

const socials: LinkItem[] = [
  { label: "Email", value: contacts.email, href: `mailto:${contacts.email}` },
  ...contacts.direct,
  ...contacts.socials,
];

const width = (el: Element | null) => el?.getBoundingClientRect().width ?? 0;

function openName(e: PointerEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) {
  const link = e.currentTarget;
  const own = Math.ceil(width(link.querySelector(".social-name > span")));
  let w = own;
  if ("clientX" in e) {
    let before = 0;
    for (let el = link.previousElementSibling; el; el = el.previousElementSibling) {
      before += width(el.querySelector(".social-name"));
    }
    const rest = width(link) - width(link.querySelector(".social-name"));
    const reach = e.clientX - link.getBoundingClientRect().left + before + 12;
    w = Math.max(own, Math.ceil(reach - rest));
  }
  link.dataset.own = String(own);
  link.style.setProperty("--name-w", `${w}px`);
}

function settleName(e: PointerEvent<HTMLAnchorElement>) {
  const link = e.currentTarget;
  const own = Number(link.dataset.own);
  if (!own || link.style.getPropertyValue("--name-w") === `${own}px`) return;
  const rest = width(link) - width(link.querySelector(".social-name"));
  if (e.clientX - link.getBoundingClientRect().left <= rest + own - 4) {
    link.style.setProperty("--name-w", `${own}px`);
  }
}

function SocialBar({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const dock = bar?.parentElement;
    if (!bar || !dock) return;
    const sync = () => {
      let open = 0;
      bar.querySelectorAll(".social-name").forEach((n) => (open += width(n)));
      dock.style.setProperty("--idle-w", `${Math.ceil(width(bar) - open)}px`);
    };
    const ro = new ResizeObserver(sync);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="social-dock">
      <nav ref={ref} className="social-bar" aria-label={label}>
        {socials.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="social-link"
            aria-label={`${item.label}: ${item.value}`}
            onPointerEnter={openName}
            onPointerMove={settleName}
            onFocus={openName}
            {...(!item.href.startsWith("mailto:") && { target: "_blank", rel: "noopener noreferrer" })}
          >
            <ContactIcon name={item.label} />
            <span className="social-name" aria-hidden="true">
              <span>{item.value}</span>
            </span>
          </a>
        ))}
        <span className="social-divider" aria-hidden="true" />
        {children}
      </nav>
    </div>
  );
}

export default function About() {
  const details = useLocalized(detailsConfig);
  const t = useLocalized(ui);
  const support = (className: string) => (
    <a href={contacts.donateUrl} target="_blank" rel="noopener noreferrer" className={`btn ${className}`}>
      <Icon name="heart" size={18} />
      {t.buyCoffee}
    </a>
  );
  return (
    <div className="stack reveal">
      <header className="about-hero">
        <Image
          src={detailsAvatar}
          alt={`Portrait of ${siteName}`}
          className="avatar"
          width={336}
          height={336}
          quality={75}
          priority
          sizes="(max-width: 768px) 120px, 168px"
        />
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.heading}</h1>
          <p style={{ marginTop: 10 }}>{homeEyebrow}</p>
        </div>
      </header>

      <Box icon="pen" title={t.aboutMe}>
        {details.aboutMe.map((para, i) => (
          <p key={i} style={{ marginTop: i ? 12 : 0 }}>{para}</p>
        ))}
      </Box>

      <FavouritesFacts />

      <SocialBar label={t.socialMedia}>{support("social-support")}</SocialBar>
      <div className="social-out">{support("btn--pill")}</div>
    </div>
  );
}
