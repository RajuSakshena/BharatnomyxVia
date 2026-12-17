# VIA District Intelligence — Self-contained dashboard pages

## Page editing model
Each dashboard is implemented in one source file under `src/pages/`:

- `home.tsx` — overview, map interaction, KPI cards and story navigation.
- `establishment-indicators.tsx`
- `credit-plan.tsx`
- `uam-msme.tsx`
- `uam-msme-units.tsx`
- `jan-dhan.tsx`
- `ration-cards.tsx`
- `multidimensional-poverty.tsx`
- `health-infrastructure.tsx`
- `road-length.tsx`
- `human-development-index.tsx`

Each page contains its own page layout, page-specific state and filters, shared chart primitives it uses, district map/profile presentation, hover/focus tooltip logic, storytelling text, and the complete page CSS. Dashboard pages do **not** import `Shell.tsx`, `Visuals.tsx`, `Map.tsx`, `core.ts`, or a shared stylesheet. Those shared implementation files have been removed from `src/`.

The app entry point `src/main.tsx` is intentionally kept small: it only provides hash routing, lazy page loading, package font loading and the global top bar. React and D3 are installed npm dependencies, not local dashboard source files.

## Data assets
The original source JSON and geographic GeoJSON remain under `public/data/` so they remain auditable, can be updated independently, and are not duplicated inside TSX files. This is the only project-file data dependency for dashboards. The UI/data logic for a dashboard is all in its `src/pages/<page>.tsx` file.

## Commands

```bash
npm install
npm run dev
npm run validate:data
npm run build
```

## Notes
- The project is focused on the 11 Vidarbha districts in the map.
- Reporting periods differ by source and must remain visible in the UI.
- Missing values remain unavailable, not zero.
- UAM files are filtered to Maharashtra before selecting Vidarbha districts.
- Source caveats are preserved in each page's methodology section.
