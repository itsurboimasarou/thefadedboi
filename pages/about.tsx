import { siteName } from "@/lib/configs/site.config";
import { details as detailsConfig, detailsAvatar } from "@/lib/configs/details.config";
import { contacts } from "@/lib/configs/contacts.config";
import { homeEyebrow } from "@/lib/configs/home.config";
import { useLocalized } from "@/lib/i18n";
import { aboutPageUi as ui } from "@/lib/ui-strings";
import type { LinkItem } from "@/lib/types";
import Icon from "@/components/ui/Icons";
import Box from "@/components/layout/Box";
import AppWindow from "@/components/layout/AppWindow";
import FavouritesFacts from "@/components/content/FavouritesFacts";
import { ContactIcon } from "@/components/contact/ContactIcon";
import Image from "next/image";
import { getChangelog } from "@/lib/changelog";

export async function getStaticProps() {
  return { props: { changelog: await getChangelog() }, revalidate: 300 };
}

const socials: LinkItem[] = [
  { label: "Email", value: contacts.email, href: `mailto:${contacts.email}` },
  ...contacts.direct,
  ...contacts.socials,
];

export default function About() {
  const details = useLocalized(detailsConfig);
  const t = useLocalized(ui);
  const support = (extra: string) => (
    <a href={contacts.donateUrl} target="_blank" rel="noopener noreferrer" className={`btn social-support ${extra}`}>
      <Icon name="heart" size={16} />
      {t.buyCoffee}
    </a>
  );

  return (
    <AppWindow
      app="/about"
      heading={t.heading}
      description={<p>{homeEyebrow}</p>}
      media={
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
      }
    >
      <Box variant="section" icon="pen" title={t.aboutMe}>
        {details.aboutMe.map((para, i) => (
          <p key={i} style={{ marginTop: i ? 12 : 0 }}>{para}</p>
        ))}
      </Box>

      <FavouritesFacts />

      <Box variant="section" icon="share" title={t.socialMedia} control={support("social-support--head")}>
        <nav className="social-bar" aria-label={t.socialMedia}>
          {socials.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="social-link"
              aria-label={`${item.label}: ${item.value}`}
              {...(!item.href.startsWith("mailto:") && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <ContactIcon name={item.label} />
              <span className="social-meta">
                <span className="social-label">{item.label}</span>
                <span className="social-handle">{item.value}</span>
              </span>
            </a>
          ))}
        </nav>
        {support("social-support--foot")}
      </Box>
    </AppWindow>
  );
}
