import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

type Props = {
  to: string;
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
};

/** Path + query string Link that bypasses TanStack's registered-route union. */
export function AppLink({ to, className, children, ...rest }: Props) {
  const [path, query] = to.split("?");
  const search = query ? Object.fromEntries(new URLSearchParams(query).entries()) : undefined;
  return (
    <Link
      to={path as never}
      search={search as never}
      activeOptions={{ exact: true, includeSearch: true }}
      className={className}
      {...rest}
    >
      {children}
    </Link>
  );
}
