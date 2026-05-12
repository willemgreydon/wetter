"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Compass,
  Droplets,
  Eye,
  GaugeCircle,
  Leaf,
  Moon,
  Shirt,
  Sparkles,
  Sunrise,
  ThermometerSun,
  Umbrella,
  Waves,
  Wind,
} from "lucide-react";
import { DailyList } from "./daily-list";
import { HourlyPanel } from "./hourly-panel";
import { Gauge, MetricCard } from "./metric-card";
import { TopBar } from "./top-bar";
import { WeatherBackground } from "./weather-background";
import type {
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  WeatherPayload,
} from "@/lib/weather/types";
import type { WeatherLocation } from "./weather-app";
import type { WeatherDisplaySettings } from "@/lib/weather/display";
import {
  formatPressure,
  formatTemperature,
  formatWind,
  getActivityAdvice,
  getComfortLabel,
  getComfortScore,
  getForecastHighlight,
  getNextHoursSummary,
  getWardrobeAdvice,
  getWeatherMood,
} from "@/lib/weather/display";

export function WeatherDashboard({
  data,
  appState,
}: {
  data: WeatherPayload;
  appState: {
    location: WeatherLocation;
    settings: WeatherDisplaySettings;
    setSettings: (settings: WeatherDisplaySettings) => void;
    favorites: WeatherLocation[];
    onSelectLocation: (location: WeatherLocation) => void;
    isLoading: boolean;
  };
}) {
  const initialDate = data.daily[0]?.date ?? new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(initialDate);

  useEffect(() => {
    setSelectedDate(data.daily[0]?.date ?? new Date().toISOString().slice(0, 10));
  }, [data.generatedAt, data.current.location, data.daily]);

  const selectedDay = useMemo(
    () => data.daily.find((day) => day.date === selectedDate) ?? data.daily[0],
    [data.daily, selectedDate]
  );

  const selectedHourly = useMemo(
    () => getHourlyForDate(data.hourly, selectedDay?.date, selectedDay?.date === data.daily[0]?.date),
    [data.hourly, selectedDay?.date, data.daily]
  );

  const selectedWeather = useMemo(
    () =>
      buildSelectedWeather(
        data.current,
        selectedDay,
        selectedHourly,
        selectedDay?.date === data.daily[0]?.date
      ),
    [data.current, selectedDay, selectedHourly, data.daily]
  );

  const c = selectedWeather;
  const comfortScore = getComfortScore(c);
  const forecastHighlight = getForecastHighlight(data);
  const nextHours = getNextHoursSummary(selectedHourly.length ? selectedHourly : data.hourly);
  const selectedDayLabel = selectedDay ? formatSelectedDayLabel(selectedDay, data.daily[0]?.date) : "Today";
  const selectedPrecipitation = selectedHourly.reduce((sum, item) => sum + item.precipitation, 0);
  const selectedHigh = selectedDay?.high ?? c.temperature;
  const selectedLow = selectedDay?.low ?? c.temperature;

  return (
    <main className="weather-shell">
      <WeatherBackground condition={c.conditionKey} />

      <div className="glass-window">
        <TopBar
          isLoading={appState.isLoading}
          favorites={appState.favorites}
          settings={appState.settings}
          setSettings={appState.setSettings}
          onSelectLocation={appState.onSelectLocation}
        />

        <section className="weather-window-inner px-4 pb-6 sm:px-8 sm:pb-8">
          <div className="mx-auto mb-5 mt-5 text-center sm:mb-6 sm:mt-2">
            <div className="theme-faint mb-2 text-xs font-bold uppercase tracking-[0.18em]">
              {selectedDayLabel}
            </div>

            <h1 className="theme-text-strong text-2xl font-extrabold tracking-[-0.035em] drop-shadow-[0_3px_12px_rgba(0,0,0,.16)] sm:text-3xl">
              {c.location}
            </h1>

            <div className="theme-text-strong mt-2 text-5xl font-light tracking-[-0.055em] sm:text-6xl">
              {formatTemperature(c.temperature, appState.settings.temperatureUnit)}
            </div>

            <div className="theme-text mt-1 text-sm font-bold">{c.condition}</div>

            <div className="theme-muted text-sm">
              Feels like {formatTemperature(c.feelsLike, appState.settings.temperatureUnit)} ·{" "}
              {getWeatherMood(c.conditionKey)}
            </div>
          </div>

          <div className="weather-main-width">
            <div className="mobile-intelligence-grid mb-[10px]">
              <AdviceCard
                icon={<Shirt className="h-4 w-4" />}
                title="Wardrobe"
                text={getWardrobeAdvice(c)}
              />

              <AdviceCard
                icon={<Activity className="h-4 w-4" />}
                title="Activity"
                text={getActivityAdvice(c)}
              />

              <AdviceCard
                className="mobile-span-2"
                icon={<Sparkles className="h-4 w-4" />}
                title="Forecast Highlight"
                text={
                  selectedDay
                    ? `${selectedDayLabel} peaks at ${selectedHigh}° with ${selectedDay.precipitationProbability}% precipitation probability.`
                    : `${forecastHighlight.wettest.day} has the highest precipitation probability at ${forecastHighlight.wettest.precipitationProbability}%.`
                }
              />
            </div>

            <div className="mobile-hero-grid mb-[10px]">
              <HeroInsight
                icon={<Sparkles className="h-4 w-4" />}
                label="Comfort"
                value={`${comfortScore}/100`}
                detail={getComfortLabel(comfortScore)}
              />

              <HeroInsight
                icon={<Umbrella className="h-4 w-4" />}
                label="Selected Hours"
                value={`${nextHours.averageTemperature}° avg`}
                detail={nextHours.label}
              />

              <HeroInsight
                icon={<ThermometerSun className="h-4 w-4" />}
                label="Day Range"
                value={`${selectedHigh}° / ${selectedLow}°`}
                detail={`${selectedDay?.precipitationProbability ?? 0}% rain risk`}
              />

              <HeroInsight
                icon={<Sunrise className="h-4 w-4" />}
                label="Sun Window"
                value={c.sunrise}
                detail={`Sunset ${c.sunset}`}
              />
            </div>

            <div className="weather-content-grid">
              <DailyList
                days={data.daily}
                settings={appState.settings}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />

              <HourlyPanel
                hourly={selectedHourly}
                settings={appState.settings}
                selectedLabel={selectedDayLabel}
              />
            </div>

            <div className="metric-grid mt-[10px]">
              <MetricCard title="UV Index" icon={<ThermometerSun className="h-4 w-4" />} className="liquid-card-sun">
                <div className="theme-text-strong text-5xl font-light tracking-[-0.04em]">{c.uvIndex}</div>
                <div className="theme-muted text-sm">
                  {c.uvIndex >= 7 ? "High protection needed" : c.uvIndex >= 4 ? "Moderate" : "Good"}
                </div>
                <div className="risk-line mt-8 h-1.5 rounded-full">
                  <div
                    className="h-3 w-3 -translate-y-1 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,.8)]"
                    style={{ marginLeft: `${Math.min(94, Math.max(2, c.uvIndex * 10))}%` }}
                  />
                </div>
              </MetricCard>

              <MetricCard title="Sun" icon={<Moon className="h-4 w-4" />} className="liquid-card-sun">
                <div className="relative h-[105px] overflow-hidden">
                  <div className="sun-arc absolute bottom-0 left-1/2 h-36 w-[310px] -translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 h-5 w-5 rounded-full bg-[var(--sun)] shadow-[0_0_22px_rgba(255,198,64,.9)]" />
                </div>
                <div className="theme-muted -mt-1 flex justify-between text-xs">
                  <span>
                    Sunrise
                    <br />
                    <b className="theme-text-strong">{c.sunrise}</b>
                  </span>
                  <span className="text-right">
                    Sunset
                    <br />
                    <b className="theme-text-strong">{c.sunset}</b>
                  </span>
                </div>
              </MetricCard>

              <MetricCard title="Humidity" icon={<Droplets className="h-4 w-4" />} className="liquid-card-humidity">
                <Gauge value={c.humidity} label="%" suffix="" />
              </MetricCard>

              <MetricCard title="Wind" icon={<Wind className="h-4 w-4" />} className="liquid-card-wind">
                <Gauge value={c.windDirection} label={getWindDirectionLabel(c.windDirection)} />
                <div className="theme-text-strong mt-2 text-center text-xl font-extrabold">
                  {formatWind(c.windSpeed, appState.settings.windUnit)}
                </div>
              </MetricCard>

              <MetricCard title="Air Quality" icon={<Leaf className="h-4 w-4" />} className="liquid-card-air">
                <div className="theme-text-strong text-5xl font-light tracking-[-0.04em]">
                  {c.airQualityIndex}
                </div>
                <div className="theme-muted text-sm">{c.airQualityIndex > 80 ? "Elevated" : "Good"}</div>
                <div className="risk-line mt-8 h-1.5 rounded-full">
                  <div
                    className="h-3 w-3 -translate-y-1 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,.8)]"
                    style={{ marginLeft: `${Math.min(94, Math.max(2, c.airQualityIndex))}%` }}
                  />
                </div>
              </MetricCard>

              <MetricCard title="Pressure" icon={<GaugeCircle className="h-4 w-4" />} className="liquid-card-pressure">
                <div className="theme-text-strong mt-10 text-3xl font-extrabold tracking-[-0.04em]">
                  {formatPressure(c.pressure, appState.settings.pressureUnit)}
                </div>
              </MetricCard>
            </div>

            <div className="glass-strip theme-muted mt-[10px] grid grid-cols-1 gap-3 rounded-[14px] px-5 py-3 text-xs sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex items-center gap-2">
                <ThermometerSun className="h-4 w-4" /> Feels like{" "}
                {formatTemperature(c.feelsLike, appState.settings.temperatureUnit)}
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" /> Visibility {c.visibility} mi
              </div>
              <div className="flex items-center gap-2">
                <Waves className="h-4 w-4" /> Dew Point{" "}
                {formatTemperature(c.dewPoint, appState.settings.temperatureUnit)}
              </div>
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4" /> Cloud Cover {c.cloudCover}%
              </div>
              <div className="flex items-center gap-2">
                <Umbrella className="h-4 w-4" /> Precipitation{" "}
                {roundOne(selectedPrecipitation || c.precipitation)} mm
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function getHourlyForDate(hourly: HourlyForecast[], date?: string, isToday = false) {
  if (!hourly.length) return [];
  if (!date) return hourly.slice(0, 24);

  const selected = hourly.filter((item) => item.date === date || item.dateTime?.startsWith(date));

  if (!selected.length) return hourly.slice(0, 24);
  if (!isToday) return selected.slice(0, 24);

  const now = new Date();
  const currentHour = String(now.getHours()).padStart(2, "0");
  const upcoming = selected.filter((item) => item.time >= `${currentHour}:00`);

  return (upcoming.length >= 6 ? upcoming : selected).slice(0, 24);
}

function buildSelectedWeather(
  current: CurrentWeather,
  selectedDay?: DailyForecast,
  hourly: HourlyForecast[] = [],
  isToday = false
): CurrentWeather {
  if (!selectedDay || isToday) return current;

  const dayMiddle = hourly.find((item) => item.time >= "12:00") ?? hourly[Math.floor(hourly.length / 2)] ?? hourly[0];

  return {
    ...current,
    temperature: averageNumber(
      hourly.map((item) => item.temperature),
      Math.round((selectedDay.high + selectedDay.low) / 2)
    ),
    feelsLike: averageNumber(
      hourly.map((item) => item.feelsLike),
      Math.round((selectedDay.high + selectedDay.low) / 2)
    ),
    condition: conditionLabel(selectedDay.conditionKey),
    conditionKey: selectedDay.conditionKey,
    humidity: averageNumber(hourly.map((item) => item.humidity), current.humidity),
    pressure: averageNumber(hourly.map((item) => item.pressure), current.pressure),
    windSpeed: averageNumber(hourly.map((item) => item.windSpeed), current.windSpeed),
    windDirection: dayMiddle?.windDirection ?? current.windDirection,
    visibility: averageNumber(hourly.map((item) => item.visibility), current.visibility),
    dewPoint: averageNumber(hourly.map((item) => item.dewPoint), current.dewPoint),
    cloudCover: averageNumber(hourly.map((item) => item.cloudCover), current.cloudCover),
    precipitation: roundOne(hourly.reduce((sum, item) => sum + item.precipitation, 0)),
    uvIndex: maxNumber(hourly.map((item) => item.uvIndex), current.uvIndex),
    sunrise: selectedDay.sunrise || current.sunrise,
    sunset: selectedDay.sunset || current.sunset,
  };
}

function averageNumber(values: Array<number | undefined>, fallback: number) {
  const valid = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (!valid.length) return fallback;
  return Math.round(valid.reduce((sum, value) => sum + value, 0) / valid.length);
}

function maxNumber(values: Array<number | undefined>, fallback: number) {
  const valid = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (!valid.length) return fallback;
  return Math.max(...valid);
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}

function conditionLabel(condition: CurrentWeather["conditionKey"]) {
  const labels: Record<CurrentWeather["conditionKey"], string> = {
    sunny: "Mostly Sunny",
    cloudy: "Cloudy",
    rain: "Rain Expected",
    storm: "Storm Risk",
    snow: "Snow Expected",
    fog: "Foggy",
  };

  return labels[condition];
}

function formatSelectedDayLabel(day: DailyForecast, todayDate?: string) {
  if (day.date === todayDate) return "Today";

  return new Date(`${day.date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function getWindDirectionLabel(degrees: number) {
  const labels = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return labels[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

function HeroInsight({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="glass-card mobile-compact-card rounded-[14px] p-4">
      <div className="theme-faint mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]">
        {icon}
        {label}
      </div>
      <div className="theme-text-strong text-xl font-extrabold tracking-[-0.03em]">{value}</div>
      <div className="theme-muted mt-1 text-xs">{detail}</div>
    </div>
  );
}

function AdviceCard({
  icon,
  title,
  text,
  className = "",
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  className?: string;
}) {
  return (
    <div className={`glass-card mobile-compact-card rounded-[14px] p-4 ${className}`}>
      <div className="theme-faint mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em]">
        {icon}
        {title}
      </div>
      <p className="theme-text m-0 text-sm leading-6">{text}</p>
    </div>
  );
}