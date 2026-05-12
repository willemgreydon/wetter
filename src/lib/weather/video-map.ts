import type { WeatherCondition } from "@/lib/weather/types";

export const WEATHER_VIDEO_QUERY: Record<WeatherCondition, string> = {
  sunny: "sunny sky clouds golden hour landscape",
  cloudy: "moody cloudy sky cinematic city",
  rain: "rain drops window city cinematic",
  storm: "thunderstorm clouds lightning cinematic",
  snow: "snowfall winter city cinematic",
  fog: "foggy forest city cinematic",
};

export const WEATHER_VIDEO_FALLBACK: Record<WeatherCondition, string> = {
  sunny: "/videos/weather/sunny.mp4",
  cloudy: "/videos/weather/cloudy.mp4",
  rain: "/videos/weather/rain.mp4",
  storm: "/videos/weather/storm.mp4",
  snow: "/videos/weather/snow.mp4",
  fog: "/videos/weather/fog.mp4",
};