import Link from "next/link";
import type { ComponentProps } from "react";
import { useWindows } from "./WindowManager";

type StackLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  toggle?: boolean;
};

export default function StackLink({ href, toggle, onClick, ...rest }: StackLinkProps) {
  const wm = useWindows();

  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        wm.launch(href, { from: e.currentTarget, toggle });
      }}
      {...rest}
    />
  );
}
