import type { ComponentProps } from "react";
import { prefetchRoute } from "@/lib/router";
import { useWindows } from "./WindowManager";

type StackLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  toggle?: boolean;
};

export default function StackLink({
  href,
  toggle,
  onClick,
  onPointerEnter,
  onTouchStart,
  onFocus,
  ...rest
}: StackLinkProps) {
  const wm = useWindows();

  return (
    <a
      href={href}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        prefetchRoute(href);
      }}
      onTouchStart={(e) => {
        onTouchStart?.(e);
        prefetchRoute(href);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        prefetchRoute(href);
      }}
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
