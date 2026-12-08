// TEMPORARY (Picture lab, phase 4): serves a demo photo after a delay, so the
// lab page can show and test images that are still loading. Removed with the
// lab once Picture is approved.
//
//   /api/picture-lab?file=<name in public/images>&delay=<ms>&v=<anything>

import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

export const GET = async (request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const file = params.get("file") ?? "";
  const delay = Math.min(Number(params.get("delay")) || 0, 10_000);

  // Only plain file names from public/images
  if (!/^[\w.-]+\.jpg$/.test(file)) return new Response(null, { status: 404 });

  await new Promise((resolve) => setTimeout(resolve, delay));
  const body = await readFile(path.join(process.cwd(), "public/images", file));

  return new Response(body, {
    headers: { "content-type": "image/jpeg", "cache-control": "no-store" },
  });
};
