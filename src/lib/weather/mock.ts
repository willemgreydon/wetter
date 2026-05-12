import type { WeatherCondition, WeatherPayload } from "./types";

const keys: WeatherCondition[] = ["sunny", "rain", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy"];
const base = new Date();
base.setHours(0, 0, 0, 0);

function isoDate(offset: number) {
  return new Date(base.getTime() + offset * 86400000).toISOString().slice(0, 10);
}

export const mockWeather: WeatherPayload = {
  provider: "Glass Demo Fallback",
  generatedAt: new Date().toISOString(),
  current: {
    location: "Linz",
    country: "Austria",
    timezone: "Europe/Vienna",
    temperature: 21,
    feelsLike: 22,
    condition: "Moderate Rain",
    conditionKey: "rain",
    humidity: 69,
    pressure: 1012,
    windSpeed: 13,
    windDirection: 225,
    visibility: 10,
    dewPoint: 15,
    cloudCover: 87,
    precipitation: 0.3,
    uvIndex: 2,
    airQualityIndex: 38,
    sunrise: "06:07",
    sunset: "17:19",
  },
  daily: Array.from({ length: 7 }).map((_, i) => ({
    date: isoDate(i),
    day: ["Today", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"][i],
    high: [23, 22, 16, 17, 21, 21, 22][i],
    low: [16, 11, 10, 9, 7, 7, 9][i],
    conditionKey: keys[i],
    precipitationProbability: [8, 61, 45, 32, 20, 16, 24][i],
    sunrise: "06:07",
    sunset: "17:19",
  })),
  hourly: Array.from({ length: 24 * 7 }).map((_, i) => {
    const dayIndex = Math.floor(i / 24);
    const hour = i % 24;
    const dateTime = `${isoDate(dayIndex)}T${String(hour).padStart(2, "0")}:00`;
    const dayHigh = [23, 22, 16, 17, 21, 21, 22][dayIndex];
    const dayLow = [16, 11, 10, 9, 7, 7, 9][dayIndex];
    const wave = Math.sin((Math.PI * (hour - 6)) / 18);
    const temperature = Math.round(dayLow + Math.max(0, wave) * (dayHigh - dayLow));

    return {
      date: isoDate(dayIndex),
      dateTime,
      time: `${String(hour).padStart(2, "0")}:00`,
      temperature,
      feelsLike: temperature + (dayIndex === 1 ? -1 : 1),
      conditionKey: keys[dayIndex],
      precipitation: dayIndex === 1 && hour > 6 && hour < 18 ? 0.4 : 0,
      humidity: [62, 76, 71, 64, 58, 55, 60][dayIndex],
      pressure: 1012 + dayIndex,
      windSpeed: 10 + dayIndex * 2,
      windDirection: 210 + dayIndex * 8,
      visibility: dayIndex === 1 ? 7 : 10,
      dewPoint: dayLow - 1,
      cloudCover: dayIndex === 0 ? 38 : 70,
      uvIndex: Math.max(0, Math.round(5 * Math.sin((Math.PI * hour) / 24))),
    };
  }),
};
