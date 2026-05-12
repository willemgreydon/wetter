"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen,
  CloudSun,
  Code2,
  Database,
  ImageIcon,
  Layers3,
  Loader2,
  Map,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import type { WeatherLocation } from "./weather-app";
import type { WeatherDisplaySettings } from "@/lib/weather/display";

type GeocodeResult = {
  id: number;
  name: string;
  shortName: string;
  country: string;
  region: string;
  lat: number;
  lon: number;
  timezone: string;
};

export function TopBar({
  isLoading,
  favorites,
  settings,
  setSettings,
  onSelectLocation,
}: {
  isLoading: boolean;
  favorites: WeatherLocation[];
  settings: WeatherDisplaySettings;
  setSettings: (settings: WeatherDisplaySettings) => void;
  onSelectLocation: (location: WeatherLocation) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [documentationOpen, setDocumentationOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    if (!settingsOpen && !documentationOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [settingsOpen, documentationOpen]);

  async function searchLocation(value: string) {
    setQuery(value);

    const trimmed = value.trim();

    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    setSearchLoading(true);

    try {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`);

      if (!response.ok) {
        setResults([]);
        return;
      }

      const json = (await response.json()) as { results?: GeocodeResult[] };
      setResults(json.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setSearchLoading(false);
    }
  }

  function selectResult(result: GeocodeResult) {
    setQuery("");
    setResults([]);
    setSettingsOpen(false);
    setDocumentationOpen(false);

    onSelectLocation({
      lat: result.lat,
      lon: result.lon,
      name: result.name,
    });
  }

  function selectFavorite(favorite: WeatherLocation) {
    setSettingsOpen(false);
    onSelectLocation(favorite);
  }

  return (
    <header className="topbar relative z-50 px-4 pt-4 text-sm sm:px-8 sm:pt-5">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[1fr_minmax(280px,460px)_1fr] md:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="theme-text flex min-w-0 items-center gap-2 font-semibold tracking-[-0.01em]">
            <CloudSun className="h-4 w-4 shrink-0 theme-icon" />
            <span className="truncate">Wetter</span>
          </div>
        </div>

        <div className="relative order-3 col-span-2 mt-2 md:order-none md:col-span-1 md:mt-0">
          <SearchBox
            query={query}
            results={results}
            isLoading={isLoading || searchLoading}
            onChange={searchLocation}
            onSelect={selectResult}
          />
        </div>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label="Change background"
            className="theme-icon hidden rounded-xl p-2 transition hover:bg-white/10 hover:text-[var(--ink-strong)] sm:inline-flex"
          >
            <ImageIcon className="h-4 w-4" />
          </button>

          <ThemeToggle />

          <button
            type="button"
            aria-label="Weather settings"
            onClick={() => {
              setSettingsOpen(true);
              setDocumentationOpen(false);
            }}
            className="theme-icon inline-flex rounded-xl p-2 transition hover:bg-white/10 hover:text-[var(--ink-strong)]"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Open project documentation"
            onClick={() => {
              setDocumentationOpen(true);
              setSettingsOpen(false);
            }}
            className="theme-icon inline-flex rounded-xl p-2 transition hover:bg-white/10 hover:text-[var(--ink-strong)]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {settingsOpen && (
        <>
          <div className="settings-popover absolute right-8 top-[72px] z-[70] hidden w-[340px] rounded-[24px] p-4 shadow-2xl ring-1 md:block">
            <SettingsPanel
              favorites={favorites}
              settings={settings}
              setSettings={setSettings}
              onSelectLocation={selectFavorite}
            />
          </div>

          <div
            className="fixed inset-0 z-[100] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Weather settings"
          >
            <button
              type="button"
              aria-label="Close weather settings"
              onClick={() => setSettingsOpen(false)}
              className="mobile-sheet-backdrop absolute inset-0"
            />

            <div className="mobile-settings-sheet absolute inset-x-0 bottom-0 max-h-[88svh] overflow-hidden rounded-t-[32px] shadow-2xl ring-1">
              <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-current opacity-25" />

              <div className="flex items-center justify-between gap-3 border-b border-[var(--stroke-soft)] px-5 py-4">
                <div className="min-w-0">
                  <div className="theme-text-strong flex items-center gap-2 text-base font-extrabold tracking-[-0.02em]">
                    <Settings className="h-4 w-4 theme-icon" />
                    Weather Settings
                  </div>
                  <div className="theme-muted mt-0.5 text-xs">
                    Search, units and favorite places
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close weather settings"
                  onClick={() => setSettingsOpen(false)}
                  className="control-icon-button"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[calc(88svh-84px)] overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-4">
                <div className="mb-5">
                  <SearchBox
                    query={query}
                    results={results}
                    isLoading={isLoading || searchLoading}
                    onChange={searchLocation}
                    onSelect={selectResult}
                    compact
                  />
                </div>

                <div className="settings-inner-card rounded-[24px] p-4">
                  <SettingsPanel
                    favorites={favorites}
                    settings={settings}
                    setSettings={setSettings}
                    onSelectLocation={selectFavorite}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {documentationOpen && <DocumentationOverlay onClose={() => setDocumentationOpen(false)} />}
    </header>
  );
}

function SearchBox({
  query,
  results,
  isLoading,
  onChange,
  onSelect,
  compact = false,
}: {
  query: string;
  results: GeocodeResult[];
  isLoading: boolean;
  onChange: (value: string) => void;
  onSelect: (result: GeocodeResult) => void;
  compact?: boolean;
}) {
  return (
    <div className="relative">
      <label
        className={[
          "search-glass flex w-full items-center gap-2 rounded-2xl px-3.5",
          compact ? "h-12" : "h-10",
        ].join(" ")}
      >
        <span className="sr-only">Search a place</span>
        <input
          value={query}
          onChange={(event) => onChange(event.target.value)}
          className="theme-text w-full bg-transparent text-sm outline-none placeholder:text-[var(--faint)]"
          placeholder="Search a place"
          autoComplete="off"
          spellCheck={false}
        />
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin theme-icon" />
        ) : (
          <Search className="h-4 w-4 theme-icon" />
        )}
      </label>

      {results.length > 0 && (
        <div className="search-results-panel absolute left-0 right-0 top-[calc(100%+8px)] z-[120] overflow-hidden rounded-2xl p-1 shadow-2xl ring-1">
          {results.map((result) => (
            <button
              key={`${result.id}-${result.lat}-${result.lon}`}
              type="button"
              onClick={() => onSelect(result)}
              className="theme-text block w-full rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/10"
            >
              <span className="block font-bold">{result.shortName}</span>
              <span className="theme-muted text-xs">
                {[result.region, result.country].filter(Boolean).join(", ")}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsPanel({
  favorites,
  settings,
  setSettings,
  onSelectLocation,
}: {
  favorites: WeatherLocation[];
  settings: WeatherDisplaySettings;
  setSettings: (settings: WeatherDisplaySettings) => void;
  onSelectLocation: (location: WeatherLocation) => void;
}) {
  return (
    <div>
      <div className="theme-text-strong mb-4 text-sm font-extrabold tracking-[-0.01em]">
        Weather Settings
      </div>

      <div className="space-y-5">
        <SettingGroup title="Temperature">
          <SegmentedButton
            value={settings.temperatureUnit}
            options={[
              ["c", "°C"],
              ["f", "°F"],
            ]}
            onChange={(value) =>
              setSettings({
                ...settings,
                temperatureUnit: value as WeatherDisplaySettings["temperatureUnit"],
              })
            }
          />
        </SettingGroup>

        <SettingGroup title="Wind">
          <SegmentedButton
            value={settings.windUnit}
            options={[
              ["kmh", "km/h"],
              ["ms", "m/s"],
              ["mph", "mph"],
            ]}
            onChange={(value) =>
              setSettings({
                ...settings,
                windUnit: value as WeatherDisplaySettings["windUnit"],
              })
            }
          />
        </SettingGroup>

        <SettingGroup title="Pressure">
          <SegmentedButton
            value={settings.pressureUnit}
            options={[
              ["hpa", "hPa"],
              ["inhg", "inHg"],
            ]}
            onChange={(value) =>
              setSettings({
                ...settings,
                pressureUnit: value as WeatherDisplaySettings["pressureUnit"],
              })
            }
          />
        </SettingGroup>

        <div>
          <div className="theme-faint mb-2 text-xs font-bold uppercase tracking-[0.16em]">
            Favorites
          </div>

          <div className="flex flex-wrap gap-2">
            {favorites.map((favorite) => (
              <button
                key={`${favorite.name}-${favorite.lat}-${favorite.lon}`}
                type="button"
                onClick={() => onSelectLocation(favorite)}
                className="favorite-pill"
              >
                {favorite.name.split(",")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentationOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[120]"
      role="dialog"
      aria-modal="true"
      aria-label="Project documentation"
    >
      <button
        type="button"
        aria-label="Close project documentation"
        onClick={onClose}
        className="mobile-sheet-backdrop absolute inset-0"
      />

      <div className="documentation-panel absolute inset-3 overflow-hidden rounded-[30px] shadow-2xl ring-1 sm:inset-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--stroke-soft)] px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="theme-faint text-[11px] font-bold uppercase tracking-[0.2em]">
              Mitterberger:Lab Weather
            </div>
            <h2 className="theme-text-strong mt-1 truncate text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">
              Documentation & Project Scope
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close project documentation"
            onClick={onClose}
            className="control-icon-button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="h-[calc(100%-73px)] overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
            <DocHero />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <DocCard
                icon={<Zap className="h-5 w-5" />}
                title="Current Runtime"
                text="Next.js App Router, TypeScript, Tailwind CSS v4, React client modules, server API routes and provider-backed Open-Meteo weather data."
              />

              <DocCard
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Production Principles"
                text="No exposed API secrets, graceful fallbacks, reduced-motion support, mobile-first controls, semantic theme tokens and resilient provider handling."
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <DocCard
              icon={<CloudSun className="h-5 w-5" />}
              title="Weather Core"
              text="Current conditions, daily forecast, hourly forecast, comfort scoring, selected-day state, day-aware metrics and weather intelligence cards."
            />

            <DocCard
              icon={<ImageIcon className="h-5 w-5" />}
              title="Atmospheric Layer"
              text="Adaptive cinematic background videos via Pexels, local gradient fallback, proxy route validation and performance-aware video loading."
            />

            <DocCard
              icon={<Database className="h-5 w-5" />}
              title="Data Providers"
              text="Open-Meteo weather and geocoding integration, server-side fetch handling, normalized weather payloads and future-ready provider fallback strategy."
            />

            <DocCard
              icon={<Layers3 className="h-5 w-5" />}
              title="Interface System"
              text="Glass cockpit layout, responsive two-column mobile cards, horizontal daily rail, fullscreen settings sheet and theme-safe text utilities."
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <DocSection
              title="Implemented Features"
              items={[
                "Adaptive weather videos and fallback gradients",
                "Open-Meteo weather provider",
                "Location search and favorites",
                "Dark/light mode with semantic theme classes",
                "Clickable daily forecast with synchronized widgets",
                "Hourly forecast panel per selected weekday",
                "Comfort score, wardrobe, activity and forecast highlights",
                "Mobile settings bottom sheet",
                "Performance optimizations for slow/mobile devices",
              ]}
            />

            <DocSection
              title="Next Scope"
              items={[
                "RainViewer radar integration",
                "Severe weather alert states",
                "Pollen and air-quality layer expansion",
                "Astronomy and moon phase panel",
                "PWA installability and offline cache",
                "AI weather summaries and activity planner",
                "Travel weather comparison",
                "Dashboard customization and draggable modules",
                "GeoSphere Austria integration",
              ]}
            />

            <DocSection
              title="Technical Guardrails"
              items={[
                "Never expose Pexels or provider API keys client-side",
                "Keep reduced-motion support intact",
                "Do not regress mobile performance",
                "Use Tailwind v4 via @import \"tailwindcss\"",
                "Keep data-theme=\"dark\" and data-theme=\"light\" support",
                "Validate video proxy source hosts",
                "Use typed weather payload contracts",
                "Preserve accessible dialog and button labels",
              ]}
            />
          </div>

          <div className="doc-surface mt-4 rounded-[24px] p-5">
            <div className="theme-faint mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
              <Code2 className="h-4 w-4" />
              Project File Map
            </div>

            <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[
                "src/app/page.tsx",
                "src/app/globals.css",
                "src/app/api/weather/route.ts",
                "src/app/api/geocode/route.ts",
                "src/app/api/weather-video/route.ts",
                "src/app/api/weather-video/proxy/route.ts",
                "src/components/weather-app.tsx",
                "src/components/weather-dashboard.tsx",
                "src/components/weather-background.tsx",
                "src/components/top-bar.tsx",
                "src/components/daily-list.tsx",
                "src/components/hourly-panel.tsx",
                "src/lib/weather/types.ts",
                "src/lib/weather/display.ts",
                "src/lib/weather/providers/index.ts",
              ].map((file) => (
                <div key={file} className="file-chip">
                  {file}
                </div>
              ))}
            </div>
          </div>

          <div className="doc-surface mt-4 rounded-[24px] p-5">
            <div className="theme-faint mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
              <Map className="h-4 w-4" />
              Product Vision
            </div>
            <p className="theme-text m-0 max-w-4xl text-sm leading-7">
              Wetter is the compact public-facing name for a premium meteorological operating system by
              Mitterberger:Lab. The goal is not a generic weather widget, but a cinematic,
              location-aware, performance-conscious dashboard that combines real weather data,
              atmospheric presentation, actionable recommendations and future-ready intelligence modules.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocHero() {
  return (
    <div className="doc-hero rounded-[28px] p-6 shadow-2xl">
      <div className="theme-faint mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--stroke-soft)] bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
        <Sparkles className="h-3.5 w-3.5" />
        Premium Weather OS
      </div>

      <h3 className="theme-text-strong max-w-2xl text-3xl font-black tracking-[-0.05em] sm:text-4xl">
        Cinematic weather intelligence for wetter.mitterbergerlab.at
      </h3>

      <p className="theme-muted mt-4 max-w-2xl text-sm leading-7">
        Built as a production-grade Next.js weather platform with adaptive video ambience,
        real forecast APIs, glassmorphism dashboard modules, mobile-first controls and a scalable
        architecture for radar, alerts, astronomy, health insights and AI-assisted weather planning.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <DocStat label="Stack" value="Next.js" />
        <DocStat label="Data" value="Open-Meteo" />
        <DocStat label="Visuals" value="Pexels" />
      </div>
    </div>
  );
}

function DocCard({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="doc-surface rounded-[24px] p-5 shadow-xl">
      <div className="theme-icon mb-4 flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--stroke-soft)] bg-white/10">
        {icon}
      </div>
      <h3 className="theme-text-strong text-base font-extrabold tracking-[-0.02em]">{title}</h3>
      <p className="theme-muted mt-2 text-sm leading-6">{text}</p>
    </div>
  );
}

function DocSection({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="doc-surface rounded-[24px] p-5 shadow-xl">
      <h3 className="theme-text-strong text-base font-extrabold tracking-[-0.02em]">{title}</h3>
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item} className="theme-muted flex gap-2 text-sm leading-6">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DocStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="doc-stat rounded-2xl p-3">
      <div className="theme-faint text-[10px] font-bold uppercase tracking-[0.16em]">{label}</div>
      <div className="theme-text-strong mt-1 text-sm font-extrabold">{value}</div>
    </div>
  );
}

function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="theme-faint mb-2 text-xs font-bold uppercase tracking-[0.16em]">
        {title}
      </div>
      {children}
    </div>
  );
}

function SegmentedButton({
  value,
  options,
  onChange,
}: {
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <div
      className="segmented-control grid gap-1 rounded-2xl p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map(([optionValue, label]) => (
        <button
          key={optionValue}
          type="button"
          onClick={() => onChange(optionValue)}
          className={[
            "rounded-xl px-2 py-2 text-xs font-extrabold transition",
            value === optionValue ? "segmented-active" : "segmented-idle",
          ].join(" ")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}