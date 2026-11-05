import { notFound } from "next/navigation";

// Imports
import { ROUTE_PATHS, isKnownPath } from "@/routes";

// Unknown paths throw notFound() during render, which Next's dev-only
// instant-navigation check reports as an error. Opt this segment out of it.
export const instant = false;

// Known paths are prerendered (usePathname resolves at build time).
// Anything else renders on request and ends in notFound() below.
export const generateStaticParams = () =>
  ROUTE_PATHS.map((path) => ({ slug: path.split("/").filter(Boolean) }));

// Rendering is owned by the transition engine (see ../layout.tsx).
// This page only decides the status code: 200 for known paths, 404 otherwise.
const SlugPage = async ({ params }: PageProps<"/[[...slug]]">) => {
  const { slug = [] } = await params;

  if (!isKnownPath(`/${slug.join("/")}`)) notFound();

  return null;
};

export default SlugPage;
