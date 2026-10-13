import { MailFilled } from "@fluentui/react-icons";
import type React from "react";
import { brandMark } from "@/components/ui/Icons";

export const contactIcons: Record<string, JSX.Element> = {
  GitHub: brandMark("github"),
  LinkedIn: brandMark("linkedin"),
  Facebook: brandMark("facebook"),
  YouTube: brandMark("youtube"),
  Instagram: brandMark("instagram"),
  Telegram: brandMark("telegram"),
  TikTok: brandMark("tiktok"),
  bilibili: brandMark("bilibili"),
  Email: <MailFilled aria-hidden="true" />,
};

const brandColors: Record<string, string> = {
  GitHub: "var(--ink)",
  LinkedIn: "#0a66c2",
  Facebook: "#1877f2",
  YouTube: "#ff0000",
  Instagram: "#e4405f",
  Telegram: "#26a5e4",
  TikTok: "#fe2c55",
  bilibili: "#fb7299",
};

export function ContactIcon({ name }: { name: string }) {
  const brand = brandColors[name];
  return (
    <span className="contact-icon" style={brand ? ({ "--brand": brand } as React.CSSProperties) : undefined}>
      {contactIcons[name] ?? contactIcons.Email}
    </span>
  );
}
