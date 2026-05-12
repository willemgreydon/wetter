# AGENTS.md

## Project
Mitterberger:Lab Weather for wetter.mitterbergerlab.at

## Mission
Build a premium cinematic weather operating system with:
- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Glassmorphism UI
- Adaptive weather video backgrounds
- Real weather provider integrations
- Dark/light mode
- Performance-first architecture

## Design Principles
- Fullscreen atmospheric dashboard
- Soft glass cards
- Cinematic weather videos
- Minimal but dense information hierarchy
- Calm typography
- Strong readability
- Responsive layout
- Luxury UI feeling

Avoid:
- Generic SaaS UI
- Flat cards
- Over-saturated gradients
- Clutter
- Weak contrast

## Tailwind v4
Use:
@import "tailwindcss";

PostCSS:
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

Never use:
@tailwind base;
@tailwind components;
@tailwind utilities;

## Theme System
Themes use:
<html data-theme="dark">
<html data-theme="light">

Use semantic classes:
- theme-text-strong
- theme-text
- theme-muted
- theme-faint
- theme-icon

Never hardcode text-white globally.

## Background Video System
Files:
- src/components/weather-background.tsx
- src/lib/weather/video-map.ts
- src/app/api/weather-video/route.ts
- src/app/api/weather-video/proxy/route.ts

Weather states:
- sunny
- cloudy
- rain
- storm
- snow
- fog

Fallback videos:
public/videos/weather/

## Performance
Required:
- cached API routes
- fallback gradients
- poster images
- reduced motion support
- no layout shift
- no blocking video render
- no hydration mismatch

## Accessibility
Required:
- aria-labels
- sr-only labels
- muted videos
- prefers-reduced-motion support
- strong contrast

## Layout
Fullscreen shell:
.weather-shell {
  min-height: 100vh;
}

Glass window:
.glass-window {
  width: 100vw;
  min-height: 100vh;
}

## Windows Commands
Clear cache:
rmdir /s /q .next

Start:
npm install
npm run dev

Build:
npm run build

## Environment
NEXT_PUBLIC_DEFAULT_LAT=48.3069
NEXT_PUBLIC_DEFAULT_LON=14.2858
NEXT_PUBLIC_DEFAULT_LOCATION=Linz, Austria
PEXELS_API_KEY=YOUR_KEY

## Completion Checklist
- build passes
- video visible
- dark mode works
- light mode works
- responsive layout works
- no console errors
- no secrets exposed
