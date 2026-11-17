// Temporary stand-in for pages that haven't been designed yet: the page's
// ground colour, counter and title, plus links to move around its site.
// Delete once every page is built.

// Types
import type { ReactNode } from "react";

// Imports
import Link from "next/link";
import { cn } from "@/utils/cn";

type PagePlaceholderProps = {
  counter: string;
  title: string;
  /** Ground + text colour + font for the whole page. */
  className: string;
  titleClassName?: string;
  labelClassName?: string;
  links?: { href: string; label: string; title?: string }[];
  /** Extra content under the links (test UI). */
  children?: ReactNode;
};

export const PagePlaceholder = ({
  counter,
  title,
  className,
  titleClassName,
  labelClassName,
  links = [],
  children,
}: PagePlaceholderProps) => {
  return (
    <section
      className={cn(
        "min-h-screen px-10 custom-flex-center flex-col gap-8 text-center",
        className,
      )}
    >
      <span className={labelClassName}>{counter}</span>
      <h1 className={titleClassName}>{title}</h1>

      {links.length > 0 && (
        <nav className="flex flex-wrap justify-center gap-6">
          {links.map(({ href, label, title }) => (
            <Link
              key={href}
              href={href}
              title={title}
              aria-label={title}
              className="underline underline-offset-4"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}

      {children}
    </section>
  );
};
