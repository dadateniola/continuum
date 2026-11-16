"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Imports
import { cn } from "@/utils/cn";
import { routes } from "@/site/routes";
import { isActiveRoute } from "@/utils/isActiveRoute";

// Constants
const NAV_ROUTES = routes.filter((route) => route.nav);

// Fixed above every page (outside the stages), so it doesn't transition.
// mix-blend-difference keeps it readable on light and dark pages alike.
const Navbar = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed top-0 inset-x-0 px-6 py-5 flex items-center justify-between text-white mix-blend-difference",
        className,
      )}
    >
      <Link href="/" className="font-medium">
        Continuum
      </Link>

      <ul className="flex items-center gap-6">
        {NAV_ROUTES.map(({ path, label }) => {
          const isActive = isActiveRoute({ href: path, pathname });

          return (
            <li key={path}>
              <Link
                href={path}
                // "page" only on the exact page; a parent section is "true"
                aria-current={
                  pathname === path ? "page" : isActive ? "true" : undefined
                }
                className={cn(
                  "transition-opacity duration-200",
                  isActive ? "opacity-100" : "opacity-50 hover:opacity-100",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Navbar;
