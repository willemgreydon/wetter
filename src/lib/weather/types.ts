export type WeatherCondition = "sunny" | "cloudy" | "rain" | "storm" | "snow" | "fog";

export type CurrentWeather = {
  location: string;
  country: string;
  timezone: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  conditionKey: WeatherCondition;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  dewPoint: number;
  cloudCover: number;
  precipitation: number;
  uvIndex: number;
  airQualityIndex: number;
  sunrise: string;
  sunset: string;
};

export type DailyForecast = {
  date: string;
  day: string;
  high: number;
  low: number;
  conditionKey: WeatherCondition;
  precipitationProbability: number;
  sunrise?: string;
  sunset?: string;
};

export type HourlyForecast = {
  time: string;
  date?: string;
  dateTime?: string;
  temperature: number;
  feelsLike?: number;
  conditionKey: WeatherCondition;
  precipitation: number;
  humidity?: number;
  pressure?: number;
  windSpeed?: number;
  windDirection?: number;
  visibility?: number;
  dewPoint?: number;
  cloudCover?: number;
  uvIndex?: number;
};

export type WeatherPayload = {
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyForecast[];
  provider: string;
  generatedAt: string;
};

export type ProviderInput = { lat: number; lon: number; locationName?: string };
export type WeatherProvider = { id: string; label: string; fetchWeather(input: ProviderInput): Promise<WeatherPayload> };