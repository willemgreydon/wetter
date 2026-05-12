import { NextResponse } from "next/server";
import { getWeather } from "@/lib/weather/providers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const lat = Number(searchParams.get("lat") || process.env.NEXT_PUBLIC_DEFAULT_LAT || 48.3069);
  const lon = Number(searchParams.get("lon") || process.env.NEXT_PUBLIC_DEFAULT_LON || 14.2858);
  const location = searchParams.get("location") || process.env.NEXT_PUBLIC_DEFAULT_LOCATION || "Linz, Austria";

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const data = await getWeather(lat, lon, location);

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
      },
    });
  } catch {
    return NextResponse.json({ error: "Weather provider failed" }, { status: 502 });
  }
}