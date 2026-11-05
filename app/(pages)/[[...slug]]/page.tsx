import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Imports
import { routes } from "@/site/routes";
import { listPaths, matchRoute, routeTitle } from "@/transition/routing";

// Unknown paths throw notFound() during render, which Next's dev-only
// instant-navigation check reports as an error. Opt this segment out of it.
export const instant = false;

const toPath = (slug: string[] = []) => `/${slug.join("/")}`;

// Known paths are prerendered (usePathname resolves at build time).
// Anything else renders on request and ends in notFound() below.
export const generateStaticParams = () =>
  listPaths(routes).map((path) => ({ slug: path.split("/").filter(Boolean) }));

export const generateMetadata = async ({
  params,
}: PageProps<"/[[...slug]]">): Promise<Metadata> => {
  const { slug } = await params;
  const match = matchRoute(routes, toPath(slug));

  return { title: match ? routeTitle(match) : "Not found" };
};

// Rendering is owned by the transition engine (see ../layout.tsx).
// This page only decides the status code: 200 for known paths, 404 otherwise.
const SlugPage = async ({ params }: PageProps<"/[[...slug]]">) => {
  const { slug } = await params;

  if (!matchRoute(routes, toPath(slug))) notFound();

  return null;
};

export default SlugPage;
