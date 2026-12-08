/** Drops a trailing slash ("/work/" → "/work") but keeps the root as "/". */
const normalize = (path: string) =>
  path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

/**
 * Whether a link should show as active for the current pathname.
 *
 * Active when the pathname is the href itself or any page below it, so a
 * section link stays active on its child pages. "/" only matches itself.
 *
 * @example
 * isActiveRoute({ href: "/atelier", pathname: "/atelier" })              // true
 * isActiveRoute({ href: "/atelier", pathname: "/atelier/work/kiln-and-co" }) // true
 * isActiveRoute({ href: "/atelier", pathname: "/atelier-old" })          // false
 * isActiveRoute({ href: "/", pathname: "/atelier" })                     // false
 * isActiveRoute({ href: "/atelier", pathname: "/atelier/work", exact: true }) // false
 */
export const isActiveRoute = ({
  href,
  pathname,
  exact = false,
}: {
  href: string;
  pathname: string;
  /** Only match the href itself, not its child pages. */
  exact?: boolean;
}) => {
  const target = normalize(href);
  const current = normalize(pathname);

  if (current === target) return true;
  if (exact || target === "/") return false;

  return current.startsWith(`${target}/`);
};
