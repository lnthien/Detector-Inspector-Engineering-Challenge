# Wikipedia Table Plotter

Detector Inspector engineering challenge: give it a Wikipedia URL. It finds a table on the page, picks a numeric column, plots the values, and saves the graph as a **PNG image**.

Built with **TypeScript** throughout: an **Express** API that does the scraping and a **React** (Vite) page that draws the chart.

## Quick start

**Requirements:** [Node.js](https://nodejs.org) 18 or newer (it includes `npm`).

```bash
npm install      # installs everything for both server/ and client/
npm run dev      # starts the API on :3001 and the web page on :5173
```

1. Open <http://localhost:5173>.
2. The example URL is already filled in: `https://en.wikipedia.org/wiki/Women%27s_high_jump_world_record_progression`. Click **Plot**.
3. Click **Download PNG**. Your browser saves the graph as an image file, for example `Mark.png`.

You can also call the API on its own:

```bash
curl "http://localhost:3001/api/chart?url=https://en.wikipedia.org/wiki/Women%27s_high_jump_world_record_progression"
# -> { "title": "...", "column": "Mark", "labels": [...], "values": [1.482, 1.517, ...] }
```

## Running the tests

```bash
npm test         # runs the server tests, then the client tests
```

| Suite | What it covers |
|---|---|
| `server/test/parseNumber.test.ts` | Turning noisy cell text into numbers: `"1.46 m (4 ft 9 in)"` → `1.46`, footnotes, thousands separators, and rejecting dates and names |
| `server/test/extractTable.test.ts` | Finding the right table and column, skipping infoboxes, handling `rowspan`, the "no numeric table" error |
| `server/test/app.test.ts` | The HTTP API: 200 / 400 (bad URL) / 502 (page download failed) / 422 (no numeric table) |
| `client/src/App.test.tsx` | User flows: plot a chart, or show an error |

Tests use local HTML fixtures and an injected fake `fetchPage`, so they run offline and always give the same result.

## How it works

```
Browser (React)                    Express API                         Wikipedia
──────────────                     ───────────                         ─────────
URL form ──GET /api/chart?url=──▶  isWikipediaUrl()  ── reject others
                                   fetchPage()       ────────────────▶ HTML
                                   extractChartData():
                                     1. find table.wikitable elements
                                     2. expand rowspan/colspan into a grid
                                     3. first column with ≥80% numeric cells
                                     4. parseNumber() each cell
Chart.js line chart  ◀──JSON─────  { title, column, labels, values }
"Download PNG" → canvas.toBase64Image() → image file
```

```
server/src/
  parseNumber.ts    cell text → number | null   (pure function)
  extractTable.ts   HTML → ChartData            (pure function, uses cheerio)
  fetchPage.ts      URL check + HTTP download
  app.ts            Express route and error → status code mapping
  index.ts          starts the server
client/src/
  App.tsx           URL form, loading and error state
  Chart.tsx         Chart.js line chart + PNG download
  api.ts            typed call to the API
```

### Design decisions

- **Split into small units.** Parsing and table extraction are pure functions with no network access, so most of the logic can be tested quickly and directly. The network call is passed into `createApp()`, so API tests never touch the internet.
- **Server does the scraping.** Browsers can't fetch Wikipedia HTML directly because of CORS. It also keeps parsing logic out of the UI.
- **The image is made in the browser.** Chart.js draws on a `<canvas>`, which can be exported as a PNG directly. This avoids native image libraries on the server (e.g. `node-canvas`), which are often hard to install, especially on Windows.
- **Tests read like behaviour.** They use BDD-style `describe('given …') / it('…')` names and Arrange / Act / Assert steps. Most were written test-first against the fixtures.

## Assumptions

1. **Which table:** the first table with the `wikitable` class (the class Wikipedia uses for content tables) that has a numeric column. Infoboxes and navigation tables are ignored. *On the sample page today, the first such table is the indoor record progression.*
2. **Which column:** the first column where at least 80% of the non-empty cells are numbers. This allows for the odd "n/a" or blank cell.
3. **What counts as a number:** a single number with an optional short unit, e.g. `1.46 m`, `12 %`, `1,234`. Footnotes such as `[1]` and bracketed conversions such as `(4 ft 9 in)` are removed first. Dates like `20 May 1922` or `1922-05-20` are **not** numbers.
4. **x-axis labels:** the column next to the numeric one (usually a name or a year), in the same row order as the table. Rows whose value can't be parsed are skipped.
5. **Chart type:** a line chart, because tables like this are usually a progression over time.
6. **Only `https://*.wikipedia.org` URLs are accepted.** Otherwise anyone could use the server to fetch arbitrary URLs (SSRF).

## Possible improvements

- Let the user choose the table and column when a page has more than one candidate.
- Prefer a date or year column for the x-axis and plot it on a time scale.
- A CLI or server-side PNG endpoint, so an image can be made without opening a browser.
- Cache fetched pages and add request rate limiting.
