# Weather provider roadmap

## MVP

- Open-Meteo Forecast API
- Open-Meteo Geocoding API
- Mock fallback

## Upgrade providers

- WeatherAPI.com for commercial weather and alerts.
- Tomorrow.io for timeline-based forecasts and enterprise-grade conditions.
- Meteomatics for professional weather, radar and advanced parameters.
- RainViewer for radar tiles.
- Open-Meteo Air Quality for pollutants.

## Architecture rule

Every provider should map into the internal `WeatherPayload` contract. UI components must never depend on provider-specific response shapes.
