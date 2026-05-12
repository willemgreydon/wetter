import { NextResponse } from "next/server";
import type { WeatherCondition } from "@/lib/weather/types";
import { WEATHER_VIDEO_QUERY } from "@/lib/weather/video-map";

type PexelsVideoFile = {
  id?: number;
  quality?: string;
  file_type?: string;
  width?: number;
  height?: number;
  link?: string;
};

type PexelsVideo = {
  id: number;
  url: string;
  image?: string;
  duration?: number;
  video_files?: PexelsVideoFile[];
  user?: {
    name?: string;
    url?: string;
  };
};

type PexelsResponse = {
  videos?: PexelsVideo[];
};

const CONDITIONS: WeatherCondition[] = ["sunny", "cloudy", "rain", "storm", "snow", "fog"];

function isWeatherCondition(value: string | null): value is WeatherCondition {
  return CONDITIONS.includes(value as WeatherCondition);
}

function pickBestVideoFile(files: PexelsVideoFile[] = []) {
  const candidates = files
    .filter((file) => {
      if (!file.link) return false;
      if (file.file_type && !file.file_type.includes("mp4")) return false;
      if (!file.width || !file.height) return false;
      if (file.width < file.height) return false;
      if (file.width > 1920) return false;
      return true;
    })
    .sort((a, b) => {
      const aWidth = a.width ?? 0;
      const bWidth = b.width ?? 0;
      const aQuality = a.quality === "hd" ? 400 : 0;
      const bQuality = b.quality === "hd" ? 400 : 0;
      return bWidth + bQuality - (aWidth + aQuality);
    });

  return candidates[0]?.link ?? null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const conditionParam = searchParams.get("condition");
  const condition: WeatherCondition = isWeatherCondition(conditionParam) ? conditionParam : "cloudy";

  const apiKey = process.env.PEXELS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        provider: "local",
        condition,
        videoUrl: null,
        proxyUrl: null,
        posterUrl: "/images/design-reference-weather-glass.jpg",
        credit: null,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  const query = WEATHER_VIDEO_QUERY[condition];

  const url = new URL("https://api.pexels.com/videos/search");
  url.searchParams.set("query", query);
  url.searchParams.set("orientation", "landscape");
  url.searchParams.set("size", "small");
  url.searchParams.set("per_page", "6");

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: apiKey,
      },
      next: {
        revalidate: 60 * 60 * 24,
      },
    });

    if (!response.ok) {
      throw new Error(`Pexels failed with ${response.status}`);
    }

    const json = (await response.json()) as PexelsResponse;
    const videos = json.videos ?? [];

    const selected = videos.find((video) => pickBestVideoFile(video.video_files)) ?? null;
    const videoUrl = selected ? pickBestVideoFile(selected.video_files) : null;

    const proxyUrl = videoUrl ? `/api/weather-video/proxy?src=${encodeURIComponent(videoUrl)}` : null;

    return NextResponse.json(
      {
        provider: "pexels",
        condition,
        videoUrl,
        proxyUrl,
        posterUrl: selected?.image ?? "/images/design-reference-weather-glass.jpg",
        credit: selected?.user?.name
          ? {
              name: selected.user.name,
              url: selected.user.url,
              sourceUrl: selected.url,
            }
          : null,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        provider: "local",
        condition,
        videoUrl: null,
        proxyUrl: null,
        posterUrl: "/images/design-reference-weather-glass.jpg",
        credit: null,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
        },
      }
    );
  }
}