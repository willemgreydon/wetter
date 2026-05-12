# Design extraction from reference screenshot

## Visual DNA

- Full-screen rainy city background with heavy blur and low saturation.
- Floating translucent desktop-app window centered on the page.
- Dark blue-grey acrylic surfaces.
- Thin semi-transparent borders.
- Low-contrast white typography.
- Small Windows-like title/search/action bar.
- Weather data shown in compact tiles rather than large web sections.

## Layout

1. Top bar with app name, search and utility icons.
2. Centered current weather hero.
3. Main forecast row: daily list left, hourly chart right.
4. Two rows of glass metric cards.
5. Bottom micro status rail.

## Token recommendations

- Background: `#07111d`, `#142033`, muted violet dusk gradients.
- Glass: `rgba(38,50,70,.42)` with 22–30px blur.
- Border: `rgba(255,255,255,.08-.16)`.
- Text: white at 94%, muted at 66%, faint at 42%.
- Accent: lime-green active marker, yellow sun icons, light-blue rain.

## Interaction ideas

- Search place with keyboard-first command palette.
- Hovering daily forecast updates chart.
- Cards can be rearranged in settings.
- Provider badge shows live/fallback/degraded state.
