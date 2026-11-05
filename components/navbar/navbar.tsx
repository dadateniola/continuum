"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Imports
import { cn } from "@/utils/cn";
import { routes } from "@/site/routes";

// Constants
const NAV_ROUTES = routes.filter((route) => route.nav);

// Fixed above every page (outside the stages), so it doesn't transition.
// mix-blend-difference keeps it readable on light and dark pages alike.
const Navbar = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed z-3 top-0 inset-x-0 px-6 py-5 flex items-center justify-between text-white mix-blend-difference">
      <Link href="/" className="font-medium">
        Continuum
      </Link>

      <ul className="flex items-center gap-6">
        {NAV_ROUTES.map(({ path, label }) => (
          <li key={path}>
            <Link
              href={path}
              aria-current={pathname === path ? "page" : undefined}
              className={cn(
                "transition-opacity duration-200",
                pathname === path ? "opacity-100" : "opacity-50 hover:opacity-100",
              )}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navbar;
