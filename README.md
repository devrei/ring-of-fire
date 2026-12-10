# Ring of Fire

An earthquake explorer using USGS data, with a static website and Python data
pipeline.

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
