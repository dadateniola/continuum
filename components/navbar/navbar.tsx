"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Imports
import { cn } from "@/utils/cn";
import { ROUTES, ROUTE_PATHS } from "@/routes";

const Navbar = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed z-3 top-0 inset-x-0 px-6 py-5 flex items-center justify-between">
      <Link href="/" className="title-base-16">
        Continuum
      </Link>

      <ul className="flex items-center gap-6">
        {ROUTE_PATHS.map((path) => (
          <li key={path}>
            <Link
              href={path}
              aria-current={pathname === path ? "page" : undefined}
              className={cn(
                "title-base-16 transition-opacity duration-200",
                pathname === path
                  ? "opacity-100"
                  : "opacity-50 hover:opacity-100",
              )}
            >
              {ROUTES[path].label}
            </Link>
          </li>
        ))}

        {/* Dev aid: a link that 404s, to check the 404 page animates */}
        <li>
          <Link
            href="/broken-link"
            className="title-base-16 opacity-50 hover:opacity-100"
          >
            404
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
