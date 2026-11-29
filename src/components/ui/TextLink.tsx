import type { AnchorHTMLAttributes } from "react";
export default function TextLink(
  props: AnchorHTMLAttributes<HTMLAnchorElement>,
) {
  return <a {...props} />;
}
