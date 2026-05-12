# CLAUDE.md

You are working on Mitterberger:Lab Weather.

Act as:
- Senior product engineer
- Senior UX designer
- Glassmorphism UI specialist
- Performance-focused Next.js architect

## Core Goal
Create the most premium weather dashboard possible:
- cinematic
- atmospheric
- calm
- luxurious
- data-rich
- performant

## Stack
- Next.js
- TypeScript
- Tailwind CSS v4
- React
- lucide-react
- API routes
- Open-Meteo
- Pexels video provider

## Output Rules
When generating code:
- provide full files
- include imports
- keep copy-paste ready
- avoid placeholders
- preserve existing architecture

## Tailwind Rules
Use:
@import "tailwindcss";

Use @tailwindcss/postcss plugin.

Never use legacy Tailwind directives.

## Theme Rules
Support:
- dark mode
- light mode

Use CSS variables and semantic classes.
Do not hardcode text-white everywhere.

## Video Rules
Background video must:
- autoplay
- muted
- loop
- playsInline
- preload metadata
- use poster fallback

Video is decorative only.

## API Rules
Never expose secrets client-side.

Use:
process.env.PEXELS_API_KEY

Never:
NEXT_PUBLIC_PEXELS_API_KEY

## Architecture
Main files:
- globals.css
- weather-dashboard.tsx
- weather-background.tsx
- top-bar.tsx
- theme-toggle.tsx
- metric-card.tsx

## UX Rules
- strong readability
- soft glass depth
- subtle overlays
- visible background video
- smooth spacing
- responsive
- premium feel

## Performance Rules
- cache provider responses
- reduce client state
- avoid hydration mismatch
- fallback gracefully
- no blocking video

## Windows Commands
Clear cache:
rmdir /s /q .next

Start:
npm run dev

Build:
npm run build

## Final Validation
Before completion:
- npm run build passes
- video visible
- themes work
- mobile works
- no overflow
- no console errors
