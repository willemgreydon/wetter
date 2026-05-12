import type { CurrentWeather, DailyForecast, HourlyForecast, WeatherCondition, WeatherPayload } from "@/lib/weather/types";

export type TemperatureUnit = "c" | "f";
export type WindUnit = "kmh" | "ms" | "mph";
export type PressureUnit = "hpa" | "inhg";

export type WeatherDisplaySettings = {
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
  pressureUnit: PressureUnit;
};

export const DEFAULT_DISPLAY_SETTINGS: WeatherDisplaySettings = {
  temperatureUnit: "c",
  windUnit: "kmh",
  pressureUnit: "hpa",
};

export function formatTemperature(value: number, unit: TemperatureUnit) {
  if (unit === "f") return `${Math.round((value * 9) / 5 + 32)} °F`;
  return `${Math.round(value)} °C`;
}

export function formatTemperatureCompact(value: number, unit: TemperatureUnit) {
  if (unit === "f") return `${Math.round((value * 9) / 5 + 32)}°`;
  return `${Math.round(value)}°`;
}

export function formatWind(value: number, unit: WindUnit) {
  if (unit === "ms") return `${Math.round((value / 3.6) * 10) / 10} m/s`;
  if (unit === "mph") return `${Math.round(value * 0.621371)} mph`;
  return `${Math.round(value)} km/h`;
}

export function formatPressure(value: number, unit: PressureUnit) {
  if (unit === "inhg") return `${(value * 0.02953).toFixed(2)} inHg`;
  return `${Math.round(value)} hPa`;
}

export function getComfortScore(current: CurrentWeather) {
  let score = 100;

  const temp = current.feelsLike;
  if (temp < 8) score -= 24;
  else if (temp < 14) score -= 12;
  else if (temp > 30) score -= 22;
  else if (temp > 26) score -= 10;

  if (current.windSpeed > 35) score -= 18;
  else if (current.windSpeed > 22) score -= 8;

  if (current.precipitation > 4) score -= 18;
  else if (current.precipitation > 0.5) score -= 8;

  if (current.humidity > 85) score -= 10;
  if (current.uvIndex > 7) score -= 8;
  if (current.airQualityIndex > 80) score -= 12;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getComfortLabel(score: number) {
  if (score >= 86) return "Excellent";
  if (score >= 70) return "Comfortable";
  if (score >= 52) return "Mixed";
  if (score >= 34) return "Demanding";
  return "Harsh";
}

export function getWeatherMood(condition: WeatherCondition) {
  const map: Record<WeatherCondition, string> = {
    sunny: "Bright and active",
    cloudy: "Soft and neutral",
    rain: "Wet and reflective",
    storm: "Unstable and intense",
    snow: "Cold and quiet",
    fog: "Low visibility",
  };

  return map[condition];
}

export function getWardrobeAdvice(current: CurrentWeather) {
  if (current.conditionKey === "rain" || current.precipitation > 0.5) return "Waterproof jacket and closed shoes recommended.";
  if (current.conditionKey === "snow" || current.feelsLike <= 2) return "Warm layers, gloves and winter shoes recommended.";
  if (current.feelsLike >= 28) return "Light breathable clothing and sun protection recommended.";
  if (current.windSpeed > 30) return "Windproof outer layer recommended.";
  if (current.feelsLike < 12) return "Light jacket or layered outfit recommended.";
  return "Comfortable everyday outfit should work well.";
}

export function getActivityAdvice(current: CurrentWeather) {
  if (current.conditionKey === "storm") return "Avoid exposed outdoor activities.";
  if (current.precipitation > 3) return "Indoor plans are the safer choice.";
  if (current.uvIndex >= 8) return "Outdoor activities are fine with strong sun protection.";
  if (current.windSpeed > 35) return "Be careful with cycling or exposed walks.";
  if (current.conditionKey === "fog") return "Drive carefully and expect reduced visibility.";
  return "Good conditions for normal outdoor plans.";
}

export function getForecastHighlight(data: WeatherPayload) {
  const hottest = data.daily.reduce((a, b) => (b.high > a.high ? b : a), data.daily[0]);
  const coldest = data.daily.reduce((a, b) => (b.low < a.low ? b : a), data.daily[0]);
  const wettest = data.daily.reduce(
    (a, b) => (b.precipitationProbability > a.precipitationProbability ? b : a),
    data.daily[0]
  );

  return {
    hottest,
    coldest,
    wettest,
  };
}

export function getNextHoursSummary(hourly: HourlyForecast[]) {
  const next = hourly.slice(0, 6);
  const avg = Math.round(next.reduce((sum, item) => sum + item.temperature, 0) / Math.max(1, next.length));
  const wetHours = next.filter((item) => item.precipitation > 0).length;

  return {
    averageTemperature: avg,
    wetHours,
    label: wetHours >= 3 ? "Rain risk in the next hours" : "Mostly stable next hours",
  };
}