"use client";

import { useEffect, useMemo, useState } from "react";
import type { WeatherCondition } from "@/lib/weather/types";

type WeatherVideoResponse = {
  provider: "pexels" | "local";
  condition: WeatherCondition;
  videoUrl: string | null;
  proxyUrl: string | null;
  posterUrl: string;
  credit: null | {
    name: string;
    url?: string;
    sourceUrl?: string;
  };
};

const GRADIENT_BY_CONDITION: Record<WeatherCondition, string> = {
  sunny:
    "radial-gradient(circle at 50% 18%, rgba(255,195,84,.42), transparent 34%), linear-gradient(140deg, #18243a 0%, #465069 45%, #08111e 100%)",
  cloudy:
    "radial-gradient(circle at 50% 18%, rgba(180,190,215,.36), transparent 34%), linear-gradient(140deg, #131d30 0%, #303a51 45%, #07111d 100%)",
  rain:
    "radial-gradient(circle at 50% 18%, rgba(160,178,212,.38), transparent 34%), linear-gradient(140deg, #101a2b 0%, #343c55 42%, #06101c 100%)",
  storm:
    "radial-gradient(circle at 50% 18%, rgba(170,140,255,.4), transparent 34%), linear-gradient(140deg, #0c1020 0%, #28253f 45%, #050913 100%)",
  snow:
    "radial-gradient(circle at 50% 18%, rgba(230,245,255,.42), transparent 34%), linear-gradient(140deg, #132032 0%, #46566b 45%, #07111d 100%)",
  fog:
    "radial-gradient(circle at 50% 18%, rgba(215,218,230,.42), transparent 34%), linear-gradient(140deg, #131b29 0%, #3f4657 45%, #09111c 100%)",
};

function shouldAvoidVideo() {
  if (typeof window === "undefined") return true;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;

  const saveData = Boolean(connection?.saveData);
  const slowConnection =
    connection?.effectiveType === "slow-2g" ||
    connection?.effectiveType === "2g";

  const verySmallScreen = window.innerWidth < 520;

  return reducedMotion || saveData || slowConnection || verySmallScreen;
}

export function WeatherBackground({ condition }: { condition: WeatherCondition }) {
  const [videoData, setVideoData] = useState<WeatherVideoResponse | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [allowVideo, setAllowVideo] = useState(false);

  const fallbackGradient = GRADIENT_BY_CONDITION[condition];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAllowVideo(!shouldAvoidVideo());
    }, 500);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!allowVideo) return;

    const controller = new AbortController();
    let cancelled = false;

    setVideoReady(false);
    setVideoFailed(false);
    setVideoData(null);

    async function loadVideo() {
      try {
        const response = await fetch(`/api/weather-video?condition=${condition}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          if (!cancelled) setVideoFailed(true);
          return;
        }

        const json = (await response.json()) as WeatherVideoResponse;

        if (!cancelled) {
          setVideoData(json);
          setVideoFailed(!json.proxyUrl && !json.videoUrl);
        }
      } catch {
        if (!cancelled) setVideoFailed(true);
      }
    }

    loadVideo();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [allowVideo, condition]);

  const videoSrc = useMemo(() => {
    if (!allowVideo || videoFailed) return null;
    return videoData?.proxyUrl || videoData?.videoUrl || null;
  }, [allowVideo, videoData?.proxyUrl, videoData?.videoUrl, videoFailed]);

  const posterSrc = videoData?.posterUrl || "/images/design-reference-weather-glass.jpg";

  return (
    <>
      <div className="weather-fallback-bg" style={{ background: fallbackGradient }} />

      {videoSrc && (
        <video
          key={videoSrc}
          className={`weather-video ${videoReady ? "weather-video-ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterSrc}
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      <div className="weather-atmosphere" />
      <div className="weather-vignette" />

      {videoData?.credit && videoReady && (
        <a
          href={videoData.credit.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="video-credit"
        >
          Video: {videoData.credit.name} / Pexels
        </a>
      )}
    </>
  );
}