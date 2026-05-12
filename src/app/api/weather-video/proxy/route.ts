import { NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set(["videos.pexels.com", "player.vimeo.com", "images.pexels.com"]);

function isAllowedUrl(value: string | null) {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const src = searchParams.get("src");

  if (!isAllowedUrl(src)) {
    return NextResponse.json({ error: "Invalid video source" }, { status: 400 });
  }

  const range = request.headers.get("range");

  const upstream = await fetch(src!, {
    headers: range ? { Range: range } : undefined,
    cache: "force-cache",
    next: {
      revalidate: 60 * 60 * 24 * 7,
    },
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json({ error: "Video upstream failed" }, { status: 502 });
  }

  const headers = new Headers();

  const passthroughHeaders = [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
    "etag",
    "last-modified",
  ];

  for (const header of passthroughHeaders) {
    const value = upstream.headers.get(header);
    if (value) headers.set(header, value);
  }

  headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}