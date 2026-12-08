import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Imports
import { site } from "../../../site";
import { listPaths, matchRoute, routeTitle } from "@/transition/server";

// Unknown paths throw notFound() during render: opt out of Next dev's
// instant-navigation check, which reports that as an error.
export const instant = false;

type Props = { params: Promise<{ slug?: string[] }> };

const toPath = (slug: string[] = []) => `/${slug.join("/")}`;

export const generateStaticParams = () =>
  listPaths(site.routes).map((path) => ({
    slug: path.split("/").filter(Boolean),
  }));

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const match = matchRoute(site.routes, toPath((await params).slug));
  return { title: match ? routeTitle(match) : "Not found" };
};

// The engine renders the page; this only decides the status code.
const SlugPage = async ({ params }: Props) => {
  if (!matchRoute(site.routes, toPath((await params).slug))) notFound();
  return null;
};

export default SlugPage;
