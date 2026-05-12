import { openMeteoCodeToCondition } from "../codes";
import type { WeatherPayload, WeatherProvider } from "../types";

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asRounded(value: unknown, fallback = 0) {
  return Math.round(asNumber(value, fallback));
}

function datePart(value: string) {
  return value.slice(0, 10);
}

function timePart(value: string) {
  return value.slice(11, 16);
}

export const openMeteoProvider: WeatherProvider = {
  id: "openmeteo",
  label: "Open-Meteo",
  async fetchWeather({ lat, lon, locationName }): Promise<WeatherPayload> {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      timezone: "auto",
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m",
      hourly:
        "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,visibility,dew_point_2m,uv_index,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
      forecast_days: "7",
    });

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      next: { revalidate: 900 },
    });

    if (!res.ok) throw new Error(`Open-Meteo failed: ${res.status}`);

    const d = await res.json();
    const currentCondition = openMeteoCodeToCondition(d.current.weather_code ?? 3);
    const nowIndex = Math.max(0, d.hourly.time.findIndex((t: string) => t >= d.current.time));

    const daily = d.daily.time.slice(0, 7).map((date: string, i: number) => ({
      date,
      day: new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
      high: asRounded(d.daily.temperature_2m_max?.[i]),
      low: asRounded(d.daily.temperature_2m_min?.[i]),
      conditionKey: openMeteoCodeToCondition(d.daily.weather_code?.[i] ?? 3).key,
      precipitationProbability: asRounded(d.daily.precipitation_probability_max?.[i]),
      sunrise: timePart(d.daily.sunrise?.[i] || ""),
      sunset: timePart(d.daily.sunset?.[i] || ""),
    }));

    const hourly = d.hourly.time.slice(0, 24 * 7).map((time: string, i: number) => ({
      date: datePart(time),
      dateTime: time,
      time: timePart(time),
      temperature: asRounded(d.hourly.temperature_2m?.[i]),
      feelsLike: asRounded(d.hourly.apparent_temperature?.[i]),
      conditionKey: openMeteoCodeToCondition(d.hourly.weather_code?.[i] ?? 3).key,
      precipitation: asNumber(d.hourly.precipitation?.[i]),
      humidity: asRounded(d.hourly.relative_humidity_2m?.[i]),
      pressure: asRounded(d.hourly.pressure_msl?.[i]),
      windSpeed: asRounded(d.hourly.wind_speed_10m?.[i]),
      windDirection: asRounded(d.hourly.wind_direction_10m?.[i]),
      visibility: Math.round(asNumber(d.hourly.visibility?.[i], 10000) / 1609),
      dewPoint: asRounded(d.hourly.dew_point_2m?.[i]),
      cloudCover: asRounded(d.hourly.cloud_cover?.[i]),
      uvIndex: asRounded(d.hourly.uv_index?.[i]),
    }));

    return {
      provider: "Open-Meteo",
      generatedAt: new Date().toISOString(),
      current: {
        location: locationName || "Current Location",
        country: "",
        timezone: d.timezone,
        temperature: asRounded(d.current.temperature_2m),
        feelsLike: asRounded(d.current.apparent_temperature),
        condition: currentCondition.label,
        conditionKey: currentCondition.key,
        humidity: asRounded(d.current.relative_humidity_2m),
        pressure: asRounded(d.current.pressure_msl),
        windSpeed: asRounded(d.current.wind_speed_10m),
        windDirection: asRounded(d.current.wind_direction_10m),
        visibility: Math.round(asNumber(d.hourly.visibility?.[nowIndex], 10000) / 1609),
        dewPoint: asRounded(d.hourly.dew_point_2m?.[nowIndex]),
        cloudCover: asRounded(d.current.cloud_cover),
        precipitation: asNumber(d.current.precipitation),
        uvIndex: asRounded(d.hourly.uv_index?.[nowIndex]),
        airQualityIndex: 38,
        sunrise: daily[0]?.sunrise || timePart(d.daily.sunrise?.[0] || ""),
        sunset: daily[0]?.sunset || timePart(d.daily.sunset?.[0] || ""),
      },
      daily,
      hourly,
    };
  },
};