import type { WeatherCondition } from "./types";

export function openMeteoCodeToCondition(code: number): { label: string; key: WeatherCondition } {
  if ([0, 1].includes(code)) return { label: "Clear Sky", key: "sunny" };
  if ([2, 3].includes(code)) return { label: "Partly Cloudy", key: "cloudy" };
  if ([45, 48].includes(code)) return { label: "Fog", key: "fog" };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "Moderate Rain", key: "rain" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "Snow", key: "snow" };
  if ([95, 96, 99].includes(code)) return { label: "Thunderstorm", key: "storm" };
  return { label: "Cloudy", key: "cloudy" };
}
