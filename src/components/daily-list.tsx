import { WeatherIcon } from "./weather-icon";
import type { DailyForecast } from "@/lib/weather/types";
import type { WeatherDisplaySettings } from "@/lib/weather/display";
import { formatTemperatureCompact } from "@/lib/weather/display";

export function DailyList({
  days,
  settings,
  selectedDate,
  onSelectDate,
}: {
  days: DailyForecast[];
  settings: WeatherDisplaySettings;
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
}) {
  return (
    <section className="daily-rail glass-card rounded-[14px] p-2" aria-label="Daily forecast">
      <div className="daily-scroll">
        {days.map((day, index) => {
          const isSelected = selectedDate ? day.date === selectedDate : index === 0;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate?.(day.date)}
              className={[
                "daily-day-button group",
                isSelected ? "daily-day-button-active" : "",
              ].join(" ")}
              aria-pressed={isSelected}
            >
              <div className="daily-date">
                <span>{formatCalendarDay(day.date)}</span>
              </div>

              <div className="daily-name">
                <span>{index === 0 ? "Today" : day.day}</span>
                <small>Rain {day.precipitationProbability}%</small>
              </div>

              <div className="daily-icon">
                <WeatherIcon condition={day.conditionKey} className="h-5 w-5" />
              </div>

              <div className="daily-temp">
                <strong>{formatTemperatureCompact(day.high, settings.temperatureUnit)}</strong>
                <span>{formatTemperatureCompact(day.low, settings.temperatureUnit)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function formatCalendarDay(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  return parsed.toLocaleDateString("en-US", {
    day: "2-digit",
  });
}