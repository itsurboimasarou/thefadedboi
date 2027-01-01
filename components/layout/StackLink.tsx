import type { ComponentProps } from "react";
import { prefetchRoute } from "@/lib/router";
import { useWindows } from "./WindowManager";

type StackLinkProps = Omit<ComponentProps<"button">, "type"> & {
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
    <button
      type="button"
      data-app={href}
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
        wm.launch(href, { from: e.currentTarget, toggle });
      }}
      {...rest}
    />
  );
}
