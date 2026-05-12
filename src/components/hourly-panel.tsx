import { WeatherIcon } from "./weather-icon";
import type { HourlyForecast } from "@/lib/weather/types";
import type { WeatherDisplaySettings } from "@/lib/weather/display";
import { formatTemperatureCompact } from "@/lib/weather/display";

export function HourlyPanel({
  hourly,
  settings,
  selectedLabel,
}: {
  hourly: HourlyForecast[];
  settings: WeatherDisplaySettings;
  selectedLabel?: string;
}) {
  const visible = hourly
    .filter((item) => Number.isFinite(item.temperature))
    .slice(0, 24);

  if (!visible.length) {
    return (
      <section
        className="glass-card relative min-h-[300px] overflow-hidden rounded-[14px] p-4 sm:min-h-[330px]"
        aria-label="Hourly forecast"
      >
        <PanelHeader selectedLabel={selectedLabel} />

        <div className="flex min-h-[220px] items-center justify-center text-center">
          <div>
            <div className="theme-text-strong text-base font-extrabold">
              Hourly forecast unavailable
            </div>
            <p className="theme-muted mx-auto mt-2 max-w-[280px] text-sm leading-6">
              The weather provider returned no usable hourly values for this day.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const temperatures = visible.map((item) => item.temperature);
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const range = Math.max(1, max - min);

  const chartWidth = 920;
  const chartHeight = 250;
  const paddingX = 26;
  const paddingTop = 28;
  const paddingBottom = 46;
  const innerWidth = chartWidth - paddingX * 2;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  const points = visible.map((item, index) => {
    const x = paddingX + (innerWidth / Math.max(1, visible.length - 1)) * index;
    const normalized = (item.temperature - min) / range;
    const y = paddingTop + innerHeight - normalized * innerHeight;

    return {
      x,
      y,
      item,
    };
  });

  const linePath = createSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? paddingX} ${chartHeight - paddingBottom} L ${
    points[0]?.x ?? paddingX
  } ${chartHeight - paddingBottom} Z`;

  const labelIndexes = pickLabelIndexes(visible.length);
  const summary = buildHourlySummary(visible);

  return (
    <section
      className="glass-card relative min-h-[300px] overflow-hidden rounded-[14px] p-4 sm:min-h-[330px]"
      aria-label={`${selectedLabel ?? "Selected day"} hourly forecast`}
    >
      <PanelHeader selectedLabel={selectedLabel} />

      <div className="theme-muted mb-2 flex flex-wrap items-center gap-2 text-xs">
        <span>{summary.temperature}</span>
        <span className="theme-faint">•</span>
        <span>{summary.precipitation}</span>
      </div>

      <div className="relative -mx-2 overflow-x-auto pb-1 hourly-scroll sm:mx-0">
        <div className="relative min-w-[760px] md:min-w-0">
          <svg
            className="h-[250px] w-full overflow-visible"
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label={`Hourly temperature curve from ${min} to ${max} degrees`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="hourly-area-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
                <stop offset="58%" stopColor="currentColor" stopOpacity="0.11" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
              </linearGradient>

              <linearGradient id="hourly-line-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.42" />
                <stop offset="48%" stopColor="currentColor" stopOpacity="0.92" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.42" />
              </linearGradient>
            </defs>

            <g className="theme-muted">
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = paddingTop + innerHeight * ratio;

                return (
                  <line
                    key={ratio}
                    x1={paddingX}
                    x2={chartWidth - paddingX}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </g>

            <path className="theme-muted" d={areaPath} fill="url(#hourly-area-gradient)" />
            <path
              className="theme-text"
              d={linePath}
              fill="none"
              stroke="url(#hourly-line-gradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            {points.map(({ x, y, item }, index) => {
              const shouldShow = labelIndexes.has(index);

              return (
                <g key={`${item.dateTime ?? item.date ?? "hour"}-${item.time}-${index}`}>
                  {shouldShow && (
                    <>
                      <text
                        x={x}
                        y={Math.max(14, y - 13)}
                        textAnchor="middle"
                        className="theme-text-strong"
                        fontSize="13"
                        fontWeight="800"
                      >
                        {formatTemperatureCompact(item.temperature, settings.temperatureUnit)}
                      </text>

                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        className="theme-text"
                        fill="currentColor"
                        opacity="0.92"
                      />
                    </>
                  )}

                  <line
                    x1={x}
                    x2={x}
                    y1={chartHeight - paddingBottom + 8}
                    y2={chartHeight - paddingBottom + 14}
                    className="theme-muted"
                    stroke="currentColor"
                    strokeOpacity={shouldShow ? "0.28" : "0.08"}
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />

                  {shouldShow && (
                    <text
                      x={x}
                      y={chartHeight - 12}
                      textAnchor="middle"
                      className="theme-muted"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {shortHour(item.time)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="grid grid-cols-8 gap-1 px-2 pt-1 sm:grid-cols-12">
            {visible.filter((_, index) => labelIndexes.has(index)).map((item, index) => (
              <div
                key={`${item.dateTime ?? item.date ?? "weather"}-${item.time}-${index}`}
                className="flex min-w-0 flex-col items-center gap-1 text-center"
              >
                <WeatherIcon
                  condition={item.conditionKey}
                  className="h-4 w-4 theme-icon drop-shadow-[0_4px_10px_rgba(0,0,0,.22)]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PanelHeader({ selectedLabel }: { selectedLabel?: string }) {
  return (
    <div className="theme-faint mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em]">
      <span>Hourly curve</span>
      <span>{selectedLabel ?? "Today"}</span>
    </div>
  );
}

function createSmoothPath(points: Array<{ x: number; y: number }>) {
  if (!points.length) return "";

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const controlX = current.x + (next.x - current.x) / 2;

    path += ` C ${controlX} ${current.y}, ${controlX} ${next.y}, ${next.x} ${next.y}`;
  }

  return path;
}

function pickLabelIndexes(length: number) {
  const indexes = new Set<number>();

  if (length <= 8) {
    for (let index = 0; index < length; index += 1) indexes.add(index);
    return indexes;
  }

  const step = length >= 20 ? 3 : 2;

  for (let index = 0; index < length; index += step) {
    indexes.add(index);
  }

  indexes.add(length - 1);

  return indexes;
}

function shortHour(time: string) {
  const hour = Number(time.slice(0, 2));

  if (!Number.isFinite(hour)) return time;

  return `${hour}`;
}

function buildHourlySummary(hourly: HourlyForecast[]) {
  const temperatures = hourly.map((item) => item.temperature);
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const precipitationSum = hourly.reduce((sum, item) => sum + item.precipitation, 0);
  const wetHours = hourly.filter((item) => item.precipitation > 0).length;

  return {
    temperature: `${max}° high / ${min}° low`,
    precipitation:
      wetHours > 0
        ? `${wetHours} wet hour${wetHours === 1 ? "" : "s"} · ${roundOne(precipitationSum)} mm`
        : "No measurable precipitation in selected hours",
  };
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}