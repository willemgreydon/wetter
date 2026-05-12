"use client";

import { useMemo, useState } from "react";
import { WeatherDashboard } from "./weather-dashboard";
import type { WeatherPayload } from "@/lib/weather/types";
import type { WeatherDisplaySettings } from "@/lib/weather/display";
import { DEFAULT_DISPLAY_SETTINGS } from "@/lib/weather/display";

export type WeatherLocation = {
  lat: number;
  lon: number;
  name: string;
};

export function WeatherApp({
  initialData,
  initialLocation,
}: {
  initialData: WeatherPayload;
  initialLocation: WeatherLocation;
}) {
  const [data, setData] = useState(initialData);
  const [location, setLocation] = useState(initialLocation);
  const [settings, setSettings] = useState<WeatherDisplaySettings>(DEFAULT_DISPLAY_SETTINGS);
  const [isLoading, setIsLoading] = useState(false);
  const [favorites, setFavorites] = useState<WeatherLocation[]>([initialLocation]);

  async function loadLocation(nextLocation: WeatherLocation) {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        lat: String(nextLocation.lat),
        lon: String(nextLocation.lon),
        location: nextLocation.name,
      });

      const response = await fetch(`/api/weather?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Weather request failed");
      }

      const nextData = (await response.json()) as WeatherPayload;

      setData(nextData);
      setLocation(nextLocation);

      setFavorites((current) => {
        const exists = current.some((item) => item.name === nextLocation.name);
        if (exists) return current;
        return [nextLocation, ...current].slice(0, 6);
      });
    } finally {
      setIsLoading(false);
    }
  }

  const appState = useMemo(
    () => ({
      location,
      settings,
      setSettings,
      favorites,
      onSelectLocation: loadLocation,
      isLoading,
    }),
    [favorites, isLoading, location, settings]
  );

  return <WeatherDashboard data={data} appState={appState} />;
}