# Ring of Fire

Explore earthquakes around the world using real USGS data. Ring of Fire turns
the catalogue into an interactive, multilingual website that runs queries in
your browser without an application server.

**See it:** [explore the live earthquake catalogue](https://devrei.github.io/ring-of-fire/).

![Earthquake feed showing USGS events in the United States](docs/explorer.png)

## What it does

- Explore earthquakes since 2000 on a map or in a newest-first feed.
- Filter by region, magnitude and date; explore charts, a calendar and
  country pages; export matching data as CSV or JSON.
- Compare the human impact of the ten strongest earthquakes using NOAA data.
- Ask an optional AI agent questions about the catalogue. The agent can call
  four checked data tools rather than run arbitrary SQL.
- Use the explorer in English, Spanish, Filipino, Korean, Arabic or Hindi.
- Share any page; links open in the sender's language with a preview card.

The site's **How it works** page (`/docs/`) explains the design for visitors.

## How it works

Python downloads USGS records and prepares a DuckDB database. The pipeline
exports a compressed Parquet file that DuckDB-WASM queries in the browser.
The website uses Next.js, TypeScript, MapLibre and Recharts and can be
exported as static files.

```mermaid
flowchart LR
    USGS["USGS catalogue"] --> Python["Python data pipeline"]
    Python --> DB["DuckDB database"]
    DB --> Parquet["Parquet snapshot"]
    DB --> Impact["Impact data preparation"]
    NOAA["NOAA impact records"] --> Impact
    Impact --> JSON["Impact JSON"]

    subgraph Browser
        App["Maps, feed and charts"] <--> Query["DuckDB-WASM"]
        Agent["Optional AI agent"] <--> Tools["Checked data tools"]
        Tools --> Query
    end

    Parquet --> Query
    JSON --> App
    JSON --> Tools
    Agent <--> Model["Chosen AI provider or local Ollama"]
    App <--> Agent
```

## Run locally

You need Python 3.13 or later, [uv](https://docs.astral.sh/uv/) and Node.js 22.
From the project root:

```sh
uv sync --locked
uv run python -m ringfire.fetch
uv run python -m ringfire.db
uv run python -m ringfire.export
uv run python -m ringfire.impact

cd web
npm ci
npm run dev
```

Open the address printed by Next.js. The first download takes time and needs
internet access to USGS and NOAA. The generated database and website data are
not committed; the GitHub Pages workflow runs the same four Python steps on
each deploy. Map layers are already included in the repository.

To refresh the snapshot, run the four Python commands again before building or
serving the site. The fetch step reuses historical yearly files and downloads
the current year again; it does not refresh automatically. For a static export,
run `npm run build -- --webpack` from `web/`; the result is in `web/out/`.
Building also needs network access for the existing Google font downloads.

When building for deployment, set `SITE_URL` to the site's public address so
link previews, canonical links and `sitemap.xml` use full addresses. On GitHub
Pages, also set `BASE_PATH` to the repository path:

```sh
BASE_PATH=/ring-of-fire SITE_URL=https://<user>.github.io/ring-of-fire npm run build -- --webpack
```

## Optional AI questions

In the explorer, open **Ask agent** and choose Anthropic, OpenAI, OpenRouter,
or Ollama. Cloud providers require your own API key and may charge for use.
The browser sends your question and tool results directly to the chosen
provider. The key stays only in browser memory while the page is open and is
never persisted. Ollama runs on your computer and requires its origin settings
to allow the site.

Questions are limited to 100 characters and API keys to 256. Keys must also be
non-empty and contain no whitespace; the provider checks whether a key is
valid.

## Tests

GitHub Actions runs the Python and web tests on pushes and pull requests.
To run them locally, install [uv](https://docs.astral.sh/uv/) and Node.js 22,
then run from the project root:

```sh
uv sync --locked
uv run --locked pytest
cd web
npm ci
npm test
```

These tests do not require the generated earthquake dataset.

Dependabot checks Python, npm and GitHub Actions dependencies weekly once the
repository is on GitHub.

## Data sources and limits

- [USGS earthquake catalogue](https://earthquake.usgs.gov/earthquakes/search/):
  public-domain earthquake records. The dataset includes events of magnitude
  4.5 and above; the map displays magnitude 5 and above.
- [NOAA NCEI Significant Earthquake Database](https://www.ngdc.noaa.gov/hazel/view/hazards/earthquake/search):
  public-domain impact data for the ten strongest earthquakes. Records are
  matched by date, distance and magnitude, so matches and missing impact
  figures should be interpreted with care.
- [Natural Earth](https://www.naturalearthdata.com/): public-domain land and
  borders. [PB2002 plate boundaries](https://github.com/fraxen/tectonicplates):
  Peter Bird (2003), Hugo Ahlenius / Nordpil, ODC-BY 1.0.

Regions come from USGS place names. Postal codes such as "CA" are spelled out,
but a few named earthquakes with no country in their name (for example "2004
Great Sumatra-Andaman Islands Earthquake") form their own region.

The site uses a snapshot, not a live warning feed. Coverage and data quality
vary by location and time. The AI can make mistakes even when using the data
tools; verify important claims against the source records. DuckDB-WASM is
loaded from a CDN, so the explorer requires a network connection.

## Licence

The project code is licensed under the [MIT licence](LICENSE). Data sources
retain their respective licences and attribution requirements above.
