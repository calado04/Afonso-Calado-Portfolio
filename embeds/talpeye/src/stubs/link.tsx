import type { AnchorHTMLAttributes } from "react";
// next/link stand-in: links leave the replica for the live prototype, in a new tab.
export default function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} target="_blank" rel="noreferrer" />;
}
