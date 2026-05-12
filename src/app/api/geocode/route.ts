import { NextResponse } from "next/server";

type OpenMeteoGeoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
};

type OpenMeteoGeoResponse = {
  results?: OpenMeteoGeoResult[];
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "8");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  try {
    const response = await fetch(url, {
      next: {
        revalidate: 60 * 60 * 24,
      },
    });

    if (!response.ok) throw new Error("Geocoding failed");

    const json = (await response.json()) as OpenMeteoGeoResponse;

    const results =
      json.results?.map((item) => ({
        id: item.id,
        name: [item.name, item.admin1, item.country].filter(Boolean).join(", "),
        shortName: item.name,
        country: item.country ?? "",
        region: item.admin1 ?? "",
        lat: item.latitude,
        lon: item.longitude,
        timezone: item.timezone ?? "",
      })) ?? [];

    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch {
    return NextResponse.json({ results: [] }, { status: 200 });
  }
}