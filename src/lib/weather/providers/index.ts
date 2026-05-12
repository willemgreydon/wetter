import { mockWeather } from "../mock";
import type { WeatherPayload } from "../types";
import { openMeteoProvider } from "./openmeteo";

export async function getWeather(lat: number, lon: number, locationName?: string): Promise<WeatherPayload> {
  try { return await openMeteoProvider.fetchWeather({ lat, lon, locationName }); }
  catch (error) { console.error(error); return { ...mockWeather, generatedAt: new Date().toISOString() }; }
}
