import { useEffect, useRef, useState } from "react";
import { contacts } from "@/lib/configs/contacts.config";
import { useLocalized } from "@/lib/i18n";
import { aboutPageUi as ui } from "@/lib/ui-strings";
import Icon from "@/components/ui/Icons";

function MomoIcon() {
  return (
    <svg
      className="support-icon support-icon--momo"
      viewBox="0 0 72 72"
      width={20}
      height={20}
      aria-hidden="true"
    >
      <rect width="72" height="72" rx="16" fill="var(--momo-badge, #ffffff)" />
      <path
        fill="var(--momo-mark, #a50064)"
        d="M51.859 10c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.034 11.353-11.353C63.212 15.133 58.177 10 51.86 10Zm0 16.19a4.845 4.845 0 0 1-4.837-4.837 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837 4.845 4.845 0 0 1-4.837 4.838ZM28.758 10a8.636 8.636 0 0 0-5.134 1.678C22.242 10.592 20.464 10 18.49 10 13.752 10 10 13.85 10 18.49v14.216h6.516V18.49c0-1.086.888-1.875 1.876-1.875 1.085 0 1.875.888 1.875 1.875v14.216h6.516V18.49c0-1.086.889-1.875 1.876-1.875 1.086 0 1.876.888 1.876 1.875v14.216h6.515V18.59C37.248 13.85 33.496 10 28.758 10ZM51.859 37.643c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.035 11.353-11.353A11.292 11.292 0 0 0 51.86 37.643Zm0 16.092a4.845 4.845 0 0 1-4.837-4.838 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837c0 2.764-2.171 4.838-4.837 4.838ZM28.758 37.643a8.636 8.636 0 0 0-5.134 1.678c-1.382-1.086-3.16-1.678-5.134-1.678-4.738 0-8.49 3.85-8.49 8.49v14.216h6.516V46.034c0-1.086.888-1.876 1.876-1.876 1.085 0 1.875.889 1.875 1.876v14.217h6.516V46.034c0-1.086.889-1.876 1.876-1.876 1.086 0 1.876.889 1.876 1.876v14.217h6.515V46.133c.198-4.739-3.554-8.49-8.292-8.49Z"
      />
    </svg>
  );
}

function KofiIcon() {
  return (
    <svg
      className="support-icon support-icon--kofi"
      viewBox="0 0 24 24"
      width={22}
      height={22}
      aria-hidden="true"
    >
      <path
        fill="var(--kofi-cup, #ffffff)"
        fillRule="evenodd"
        d="M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208ZM17.898 6.949c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026Z"
      />
      <path
        className="support-kofi-heart"
        fill="var(--kofi-heart, #ff5e5b)"
        d="M7.507 7.131c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298Z"
      />
    </svg>
  );
}

export default function SupportButton() {
  const t = useLocalized(ui);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`support-duo${open ? " support-duo--open" : ""}`}
      role="group"
      aria-label={t.supportLabel}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="support-actions">
        <a
          href={contacts.donateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="support-half support-half--momo"
          aria-label={`${t.donateMomoVerb}MoMo`}
        >
          <MomoIcon />
          <span className="support-brand">MoMo</span>
        </a>
        <a
          href={contacts.kofiUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="support-half support-half--kofi"
          aria-label={`${t.donateKofiVerb}Ko-fi`}
        >
          <KofiIcon />
          <span className="support-brand">Ko-fi</span>
        </a>
      </div>

      <button
        type="button"
        className="support-cover"
        aria-expanded={open}
        aria-label={t.supportLabel}
        onClick={() => setOpen(true)}
      >
        <span className="support-cover-tile" aria-hidden="true">
          <Icon name="heart" weight="Filled" size={22} />
        </span>
        <span className="support-cover-body">
          <span className="support-cover-label">{t.donate}</span>
        </span>
      </button>
    </div>
  );
}
