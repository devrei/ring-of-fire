# Ring of Fire handoff

Last updated: 2026-12-09

## Current objective

Give Ring of Fire a proper public landing page at `/` while keeping the existing
multilingual earthquake explorer at `/[locale]/`.

Add a recruiter-facing technical case study at `/docs/` that explains the
problem, architecture, engineering decisions, tradeoffs, evidence, and next
iteration without inventing project metrics.

This is the first project in a broader portfolio pass: each standalone project
should have a clear landing page that explains the value before opening the
working product.

## Decisions

- The landing page is a static Server Component and remains compatible with the
  project's `output: "export"` deployment.
- The page uses the existing design tokens and CSS-module conventions.
- The main CTA opens the English explorer at `/en/`.
- Direct links expose all six existing language routes.
- The landing visual is CSS-based, so the page adds no image download or runtime
  dependency.
- The explorer, data files, chart components, and translations are unchanged.

## Progress

- [x] Audited the existing root route, locale routes, design tokens, and static
  export configuration.
- [x] Confirmed the repository was clean before work began.
- [x] Replace the root redirect with the landing page.
- [x] Add landing-page metadata and styling.
- [x] Run lint, tests, and the production static build.
- [x] Add a recruiter-facing `/docs/` case study and link it from the landing page.
- [x] Re-run validation with the new docs route.
- [ ] Review the generated page at desktop and mobile sizes.

## Validation

- `npm run lint` — passed.
- `npm test` — passed, 11/11 tests.
- `next build --webpack` — passed and generated the static root page,
  recruiter case study, and all six locale routes.
- The build requires network access for the project's existing `next/font`
  Google font downloads.
- Existing non-blocking warning: DuckDB WASM's Node bundle contains a dynamic
  dependency expression.
- Visual browser review is still pending because the current execution
  environment has no browser renderer or screenshot driver available.

## Files in this slice

- `web/src/app/(root)/layout.tsx`
- `web/src/app/(root)/page.tsx`
- `web/src/app/(root)/page.module.css`
- `web/src/app/(root)/docs/page.tsx`
- `web/src/app/(root)/docs/page.module.css`
- `HANDOFF.md`

## Follow-up ideas

- Establish a small landing-page checklist or template for the other portfolio
  projects: proposition, product preview, evidence/data source, primary CTA,
  accessibility, responsive QA, and deployment check.
- Consider an Open Graph image after the landing-page pattern is approved.

## SEO and accessibility review — 2026-12-09

Review scope: the public landing page and recruiter case study, plus shared
metadata and locale routing. This was a static code/output review; Lighthouse,
axe, keyboard browser testing, and screen-reader testing are not available in
the current environment.

### Confirmed strengths

- Unique page titles, meta descriptions, and one clear `h1` on both public
  pages.
- Crawlable static HTML and ordinary links; `/`, `/docs/`, and all six locale
  routes are present in the production export.
- Semantic `main`, `nav`, `header`, `section`, `article`, `aside`,
  lists, description lists, and footer structure.
- Correct `lang` attributes for public pages and correct `lang` plus `dir`
  for localized explorer pages.
- Reduced-motion handling for the only landing-page animation.
- Checked text colour pairs pass WCAG AA contrast; the lowest tested pair is
  the light-theme accent text at 5.00:1.
- Descriptive link text and hidden decorative arrow glyphs.

### Priority fixes before launch

1. Decide the production origin. Then add canonical URLs, a sitemap, and
   reciprocal `hreflang` alternates (including `x-default`) for the six
   localized explorer routes.
2. Add Open Graph and Twitter metadata plus a social-share image for the landing
   page and recruiter case study.
3. Add a keyboard-visible “Skip to main content” link on both long public pages.
4. Add explicit, high-contrast `:focus-visible` styles for navigation, CTA,
   language, and inline links; do not rely only on browser defaults.

### Secondary improvements

- Change the landing preview wrapper to a semantic `figure`/`figcaption`, or
  remove its unsupported generic `aria-label`.
- Give compact navigation/text links an explicit minimum target height; verify
  WCAG 2.2 target spacing in a browser.
- Set explicit RTL direction on the Arabic language link in the English landing
  page so the label and arrow order remain predictable.
- Consider `SoftwareApplication` and `Dataset` JSON-LD only after the public
  URL, author/organization identity, and repository/contact links are known.
- Add the recruiter's missing conversion details: author role, source repository,
  contact/resume link, and deployment URL.

## Feed view — 2026-12-09

Added a first-class Map / Feed switch to the localized earthquake explorer.
The feed is a newest-first, semantic list driven by the same region, magnitude,
and date filter state as the map and charts.

### Feed behaviour

- Shows 20 events initially and loads 20 more on request.
- Each card includes localized magnitude, place, UTC date/time, depth, and
  region, plus a link to the original USGS event page.
- Selecting a region from a card updates the shared explorer filter, so the
  feed, map, charts, and filter chips remain synchronized.
- The switch uses native buttons with `aria-pressed`; result counts use a
  polite live region, and the feed itself is an ordered list of articles.
- Added feed and view-switch copy to all six locale files: English, Spanish,
  Filipino, Korean, Arabic, and Hindi.

### Feed validation

- Translation JSON parsed successfully with `jq`.
- `npm run lint` — passed.
- `npm test` — passed, 12/12 tests, including the new UTC formatter test.
- `next build --webpack` — passed and generated all static routes.
- The exact newest-first feed query was run against the exported Parquet file;
  schema, timestamp formatting, total count, and USGS IDs were confirmed.
- Existing non-blocking build warnings remain unchanged: package-lock root
  detection and DuckDB WASM's dynamic dependency expression.
- Visual browser review at desktop and mobile sizes is still pending.

### Feed files

- `web/src/components/EarthquakeFeed.tsx`
- `web/src/components/EarthquakeFeed.module.css`
- `web/src/components/Explorer.tsx`
- `web/src/components/Explorer.module.css`
- `web/src/lib/names.ts`
- `web/src/lib/names.test.ts`
- `web/messages/*.json`

### Recruiter-facing U.S. default

- The explorer now opens with a virtual `United States` region selected instead
  of the whole world.
- USGS labels U.S. events by state, so the virtual region groups all 50 state
  labels plus the District of Columbia in shared filter SQL. It currently
  covers 4,797 catalogue events.
- The map uses the same grouped filter and opens over North America; feed cards
  can still drill from the grouped view into an individual state.
- `Show everything` continues to reset to the original worldwide view.
- The region picker and earthquake agent both recognize the virtual United
  States selection, localized through the existing country-name formatter.
- Added filter tests for the grouped default and world reset. Validation after
  this change: lint passed, 14/14 tests passed, production build passed, the
  grouped Parquet query returned data, and the running preview rendered the
  United States selection.

### Recruiter-facing feed default

- The localized explorer now opens in Feed view rather than Map view.
- Map remains immediately available in the view control and is styled as the
  primary CTA, with a map icon and an `aria-pressed` active state.
- The feed still defaults to the grouped United States selection; switching to
  Map preserves the same shared filter.
- Stabilized the Map / Feed control placement: the desktop header now uses a
  fixed control column, both view buttons have equal widths, and only the
  narrow-screen layout is allowed to wrap.

## Explorer modularization and tests — 2026-12-10

Separated the recruiter-facing explorer work into focused UI and domain
modules. `Explorer.tsx` now owns shared state and composition only (62 lines),
while the view panel owns the Map / Feed presentation and responsive layout.

### New module boundaries

- `components/ExplorerViewPanel.tsx` — view heading, equal-width switch,
  region picker, map/feed branch, map legend, and browser-only map boundary.
- `components/ExplorerViewPanel.module.css` — stable desktop control placement,
  CTA styling, map dimensions, legend, and the narrow-screen wrap rule.
- `lib/explorerView.ts` — allowed views and the recruiter-facing Feed default.
- `lib/feed.ts` — validated, newest-first feed SQL and page-size policy.
- `lib/regions.ts` — real/virtual region matching, safe SQL predicates, the
  United States state group, and picker-region policy.
- `components/Explorer.tsx` — filter/view state, agent wiring, charts, and
  high-level composition only.

### Test coverage added

- Feed is the default and only configured views are accepted.
- Feed SQL includes a total count, newest-first ordering, pagination, and the
  grouped U.S. predicate.
- Invalid or injectable feed limits are rejected.
- United States membership, territory exclusion, catalogue-region matching,
  safe SQL predicates, picker ordering, and small-region filtering.
- Existing default-filter and world-reset coverage remains.

Validation: lint passed, 22/22 Node tests passed, `git diff --check` passed,
the production static build passed, and the running preview still renders Feed
and United States as the active defaults. There is no configured browser test
harness in this repository; Playwright appears only as an optional transitive
package, so responsive placement still requires manual visual QA or a future
explicit browser-testing setup.

## Charts and exports area — 2026-12-10

Added a localized `/{locale}/charts/` area so analytical visuals and data tools
are separate from the live feed/map and exact report tables on `/{locale}/`.
Shared pill navigation now links Live reports, Charts & exports, and the
recruiter case study from both localized routes.

### Charts route

- Keeps the grouped United States default and shared region/magnitude/date
  filter model.
- Hosts the Recharts yearly timeline and active-region comparison removed from
  the main reports route.
- Includes the earthquake agent and shared filter chips, so agent-produced
  filters update charts, table previews, and downloads together.
- Has localized page metadata and UI copy in English, Spanish, Filipino,
  Korean, Arabic, and Hindi.

### Table, copy, and export tools

- The accessible table previews the 50 newest matching catalogue events.
- JSON and CSV modes expose scrollable text previews of the same rows.
- Copy preview produces JSON, CSV, or tab-separated table text according to the
  selected mode and reports success/failure through a polite live region.
- Download all JSON/CSV queries every matching row only after the user clicks;
  the initial page does not load the full selection into memory.
- Downloads use stable, selection-aware filenames and raw USGS fields:
  event ID, UTC time, magnitude, depth, region, place, latitude, and longitude.
- CSV serialization quotes commas, quotes, and line breaks and prefixes values
  that spreadsheet software could interpret as formulas.

### Additional modules and validation

- Added reusable `RegionPicker` and `ProjectNav` components.
- Added `ChartsExplorer`, `DataWorkbench`, and their isolated CSS modules.
- Added pure `lib/export.ts` query/serialization helpers and tests.
- Expanded region helpers with one shared count query and agent vocabulary.
- Translation JSON validation, lint, 26/26 tests, `git diff --check`, and the
  production build passed. The build now statically generates 17 pages,
  including all six charts routes.
- The running preview served `/en/charts/` with its navigation, U.S. default,
  data table, and export controls. Interactive clipboard/download and responsive
  browser QA remain manual because no browser automation harness is configured.

## ISO country routes and focused maps — 2026-12-10

Added a localized country directory and canonical ISO-code detail routes. The
country selection is encoded in the path, never in query parameters:
`/{locale}/countries/JP/`, `/{locale}/countries/US/`, and so on.

### Country catalogue policy

- `lib/countries.ts` is a checked-in catalogue of 107 verified countries and
  ISO territories represented by at least 20 events.
- Each entry maps one canonical current ISO alpha-2 code to the exact USGS
  region label or labels used by the Parquet catalogue.
- The United States groups all state labels under `US`; Myanmar groups
  `Myanmar`, `Burma (Myanmar)`, and `Burma` under `MM`.
- Ocean ridges, offshore zones, named sea regions, and ambiguous `Georgia`
  records are not exposed as country pages.
- Only uppercase canonical codes are statically generated; obsolete codes such
  as `SU` are rejected rather than redirected.

### Country experience

- `/{locale}/countries/` provides a localized, searchable country directory.
- Each detail page has localized metadata, an ISO-path country switcher,
  recorded-event count, strongest magnitude, median depth, and latest event.
- The focused map queries only that country's rows, including magnitude 4.5
  events, and computes its own circular-longitude center and zoom from those
  points. It does not reuse or fade the global map dataset.
- Each country page reuses the accessible 50-row table/JSON/CSV preview and
  supports full country-scoped JSON/CSV downloads.
- Country directory cards, the focused-map heading, and country selector now
  show flags derived directly from canonical ISO alpha-2 codes. Decorative
  flags are hidden from assistive technology where the localized country name
  already supplies the label; no image assets or third-party flag requests are
  used.
- Shared project navigation now includes Live reports, Charts & exports,
  Countries, and the recruiter case study in all six languages.

### Country validation

- Added tests for unique canonical ISO codes, case-insensitive catalogue lookup,
  obsolete-code rejection, U.S./Myanmar composites, localized country names,
  safe country SQL, summary queries, and country-scoped exports.
- Translation JSON validation, lint, 29/29 tests, and `git diff --check` passed.
- The production static build generated 665 pages: six country directories and
  642 localized country detail pages alongside the existing routes.
- The running preview served `/en/countries/` and `/en/countries/JP/`. The
  direct Japan catalogue check returned 12,992 events, magnitude 9.1 strongest,
  and 35.0 km median depth.
- Visual WebGL camera QA, country switching, clipboard, and actual download
  clicks remain manual because browser automation is not configured.

## Explicit light, dark, and system themes — 2026-12-10

Added a shared three-option theme control across the landing page, recruiter
case study, live reports, charts, country directory, and all country detail
pages.

- System remains the default and follows `prefers-color-scheme`.
- Light and Dark override the OS preference through `data-theme` tokens and
  persist in `localStorage` under `ringfire.theme`.
- A dependency-free script in both root layouts applies a saved explicit theme
  in `<head>` before paint, avoiding a light/dark flash during hydration.
- The control uses pressed-state native buttons, icon plus localized accessible
  labels, visible focus, and a shared external-store subscription so multiple
  controls remain synchronized without effect-driven state updates.
- Theme labels are translated in all six explorer languages. Landing/docs use
  equivalent English labels.
- MapLibre listens for the same `themechange` event and immediately recolors
  ocean, land, borders, plates, earthquake depth marks, and strokes after a
  manual selection; it still responds to OS theme changes in System mode.
- No theme package or external asset was added.

Validation: translation JSON checks, lint, 33/33 tests, `git diff --check`, and
the 665-page production build passed. Live HTML checks confirmed the pre-paint
script and controls on the landing page plus English and Arabic country routes.
Visual theme switching and persisted reload behavior remain manual browser QA.

## Shared site header and footer — 2026-12-10

Replaced the separate landing, recruiter, reports, charts, and country menus
with one consistent site shell.

- The global header links to Home, Live demo, Charts & exports, Countries, and
  the recruiter case study in a stable order, with the current section exposed
  through `aria-current`.
- Explorer routes retain localized navigation, language selection, and theme
  controls. Root landing and recruiter pages use the same shell in English.
- The global footer repeats the feature navigation and preserves the relevant
  USGS data or recruiter-case-study attribution.
- Semantic `header`, `nav`, `main`, and `footer` landmarks no longer nest the
  site navigation inside page content. Focus styles and horizontally scrollable
  narrow-screen navigation are included.
- Removed the superseded `HeaderControls` and `ProjectNav` components.

Validation: all six translation files include the new Home label; lint, 33/33
tests, `git diff --check`, and the webpack production build passed. The build
generated all 665 static pages. Exported HTML checks confirmed the brand,
footer, and active navigation state on the landing, English demo, charts,
country directory, Japan detail, Arabic RTL, and recruiter routes. The prior
development server was no longer running after the build, so interactive
responsive navigation remains a manual browser check.

## Calendar heatmap — 2026-12-10

Added a daily earthquake calendar to the existing localized Charts & exports
area at `/{locale}/charts/`.

- A year selector covers every catalogue year from 2000 through the current
  year; daily cells use a five-step activity scale based on matching event
  counts.
- The heatmap follows the shared region, magnitude, and date filters. Selecting
  an active day applies that date to every chart, table, preview, and export.
  A localized Back to year view action clears only the date selection while
  preserving the active region, magnitude, and calendar year.
- Each active cell has a localized keyboard-focusable label with the full date,
  event count, strongest magnitude, and median depth.
- A collapsible monthly table provides exact earthquake and active-day totals
  as a non-visual alternative to the colour scale.
- Calendar UI copy is localized in English, Spanish, Filipino, Korean, Arabic,
  and Hindi. The time grid remains left-to-right in every locale while labels
  follow the page language.
- Pure helpers validate the year-bounded SQL, leap-day placement, activity
  levels, and year ordering.

Validation: all translation JSON parsed, lint passed without warnings, 36/36
tests passed, `git diff --check` passed, and the webpack production build
generated all 665 static pages. Interactive tooltip, horizontal-scroll, and
day-selection review remain manual browser QA.

## Earthquake agent side drawer — 2026-12-10

Moved the optional AI agent out of the main report flow on both the live demo
and Charts & exports routes.

- A fixed, localized chat launcher opens the agent in a right-side modal
  drawer, keeping the earthquake feed, map, charts, and tables visually primary.
- A prominent localized notice identifies it as browser-only AI chat, states
  that the site has no application server, and explains that the browser
  connects directly to the visitor's chosen AI provider.
- The native `dialog` element supplies focus trapping, Escape-to-close, modal
  semantics, and focus return to the launcher. A visible close control and
  labelled backdrop are included.
- The drawer uses the existing agent instance and settings, so questions,
  answers, tool steps, provider choice, and in-memory credentials persist while
  it is opened and closed.
- Mobile uses a full-width drawer and icon-only launcher with an accessible
  name. Long conversations scroll independently and settings remain a readable
  single column.
- Agent filter actions still update the underlying data view without changing
  its query validation or tool boundaries.

Validation: all six translation files parsed, lint and 36/36 tests passed, and
`git diff --check` passed. Native-dialog interaction, mobile sizing, and focus
return still require manual browser QA.

## Photorealistic landing hero — 2026-12-10

Replaced the CSS globe mockup on `/` with a photorealistic, representative
Pacific coastline generated for the project.

- The selected image shows calm ocean, layered coastal ridges, exposed rock,
  vegetation, and a small road/settlement for scale. It contains no damage,
  flames, eruption, tsunami, labels, fake fault lines, logos, or text.
- The source 1536×1024 PNG was converted to a 419 KB WebP and saved at
  `web/public/images/ring-of-fire-coast-hero.webp`.
- The image uses a responsive Next Image with static-export-safe unoptimized
  delivery, explicit sizing, eager preload/high fetch priority, an accurate alt
  description, and a visible “AI-generated image” disclosure.
- Desktop uses a tall editorial crop beside the hero copy; narrow screens use
  the original 3:2 composition. The overlay keeps the caption legible in both
  colour themes.

Generation tool: Codex built-in image generation (the tool did not expose a
model identifier). Final prompt:

> Use case: photorealistic-natural. Asset type: landing-page hero photograph
> for an earthquake data explorer. A wide, highly realistic documentary aerial
> photograph of a rugged Pacific coastline shaped by tectonic terrain: deep
> blue water, steep rust-brown and muted green coastal ridges, exposed rock
> strata, a narrow winding road, small distant settlement, and light coastal
> haze. Photorealistic editorial landscape photography; 3:2 landscape; high
> oblique aerial view; strong diagonal coastline; terrain weighted toward the
> right and center. Natural late-afternoon sunlight, warm highlights, long soft
> shadows, calm observational mood. No text, labels, logos, watermark, damage,
> collapsed buildings, lava, flames, eruption, tsunami, smoke, emergency
> vehicles, fake scientific overlays, oversaturated HDR, or fantasy terrain.

## Primary live-demo navigation — 2026-12-10

The shared header now treats Live demo as the primary navigation action: a
filled accent pill with an external-direction arrow, stronger weight, hover
feedback, visible keyboard focus, and an outlined current-page state. Other
section links and all footer navigation remain visually quiet, preserving one
clear call to action from the landing and recruiter pages.

## Accessibility polish and "How it works" — 2026-12-10

- Done from the review above: skip link on every page, a page-wide focus ring,
  44px footer/brand/text-link targets, per-language `lang`/`dir` on the landing
  language links, and `aria-label` removed from elements that cannot carry it.
  Open Graph, canonical/hreflang, sitemap and robots were added earlier today.
- The "Recruiter case study" page is now a general "How it works" page at the
  same address (`/docs/`), labelled in all six languages. It explains the data
  flow, design choices, the AI assistant, the data's limits and the sources.
- Still to check in a real browser: keyboard tab order with the skip link, and
  screen-reader output on the landing and How it works pages.
