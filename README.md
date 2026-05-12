# Mitterberger:Lab Weather Glass

Premium weather app for `wetter.mitterbergerlab.at`.

## Start locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

```bash
cp .env.example .env.local
```

The app works out of the box with Open-Meteo. No key is required for the MVP provider.

## Included

- Next.js App Router + TypeScript
- Screenshot-inspired glassmorphism UI
- Rainy wallpaper layer using `/public/images/design-reference-weather-glass.jpg`
- Acrylic app window, search bar, daily forecast list, hourly temperature panel
- UV, Sun, Humidity, Wind, Air Quality and Pressure cards
- Bottom micro-metrics: feels-like, visibility, dew point, cloud cover, precipitation
- Open-Meteo live API integration
- API route: `/api/weather?lat=48.3069&lon=14.2858&location=Linz`
- API route: `/api/geocode?q=Linz`
- Mock fallback for offline/provider failure states

## Production deployment

Deploy the project root to Vercel and attach:

```txt
wetter.mitterbergerlab.at
```

Set the environment variables from `.env.example` in Vercel.

## Next GOD-TIER upgrades

1. Add real place search with client-side command menu.
2. Add radar maps with RainViewer or Meteomatics tile layers.
3. Add air quality provider via Open-Meteo Air Quality API.
4. Add severe weather alerts via national weather services or commercial providers.
5. Add widgets mode for compact iframe embeds.
6. Add user preferences for units, theme, cards and default location.
7. Add PWA install, offline cache and push alerts.
