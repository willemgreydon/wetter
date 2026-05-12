import { WeatherApp } from "@/components/weather-app";
import { getWeather } from "@/lib/weather/providers";

export default async function Home() {
  const lat = Number(process.env.NEXT_PUBLIC_DEFAULT_LAT || 48.3069);
  const lon = Number(process.env.NEXT_PUBLIC_DEFAULT_LON || 14.2858);
  const locationName = process.env.NEXT_PUBLIC_DEFAULT_LOCATION || "Linz, Austria";

  const data = await getWeather(lat, lon, locationName);

  return <WeatherApp initialData={data} initialLocation={{ lat, lon, name: locationName }} />;
}