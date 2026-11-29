# SauceDemo BDD UI Test Automation Framework

A Web UI test automation framework built with **Playwright**, **Cucumber (Gherkin)** and **Allure**, written in TypeScript using the **Page Object Model**. It tests the public demo shop [saucedemo.com](https://www.saucedemo.com) (login, product catalogue, cart and checkout).

Test data can come from **Excel**, a **SQLite database** or **Redis**, and a **GitHub Actions** pipeline runs everything on Chromium, Firefox and WebKit whenever code is merged.

| Requirement | How it is covered |
|---|---|
| Multi-browser Web UI automation | Playwright; `BROWSER=chromium\|firefox\|webkit`, CI matrix runs all three |
| Gherkin + BDD | `@cucumber/cucumber`, features in `features/` |
| Scenario Outline / data-driven | Used in all three feature files (`Examples:` tables) |
| Reporting | Allure (`allure-cucumberjs`) with screenshots on failure, plus a Cucumber HTML report |
| Data sources | Excel (`exceljs`), SQLite (built-in `node:sqlite`), Redis (`ioredis`) behind one `DataProvider` interface |
| Design pattern | Page Object Model (`src/pages`) |
| Example tests | Login, sorting/finding products, cart, checkout form submission (29 scenarios) |
| GitHub | CI workflow, PR/issue templates, branch strategy in [docs/GITHUB_WORKFLOW.md](docs/GITHUB_WORKFLOW.md) |
| Documentation | This file + [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) + [docs/GITHUB_WORKFLOW.md](docs/GITHUB_WORKFLOW.md) |

> **A note on "search":** SauceDemo has no search box. The "find a product" requirement is covered by sorting the catalogue and opening a product's detail page (`features/inventory.feature`).

## Project structure

```
.
├── features/                 Gherkin scenarios (what we test)
│   ├── login.feature
│   ├── inventory.feature
│   └── checkout.feature
├── src/
│   ├── steps/                Step definitions (glue between Gherkin and page objects)
│   ├── pages/                Page objects (how we drive the UI)
│   ├── data/                 DataProvider interface + Excel / SQLite / Redis implementations
│   ├── support/              Cucumber World and hooks (browser lifecycle, screenshots)
│   ├── config/env.ts         All configuration, read from environment variables
│   └── utils/                Logger, price parsing
├── scripts/                  seed-data.ts (builds the data sources), clean.js
├── test-data/                Generated Excel + SQLite files
├── docs/                     Architecture, GitHub workflow, team tasks
├── .github/                  CI workflow, PR and issue templates
└── cucumber.js               Runner configuration (formatters, parallelism, retries)
```

## Getting started

**Prerequisites:** Node.js 22.13+ (the SQLite source uses Node's built-in `node:sqlite`, so nothing needs compiling), Git. Docker is optional (only for Redis). Allure's CLI needs Java 11+ to build reports.

```bash
git clone <your-repo-url>
cd saucedemo-bdd-framework
npm install
npx playwright install            # downloads the browsers
cp .env.example .env              # optional, defaults work
npm run seed                      # creates test-data/test-data.xlsx + .db (and fills Redis if running)
npm run test:local                # runs everything except @redis scenarios
```

### Running with Redis

```bash
docker compose up -d              # starts Redis on 6379
npm run seed                      # writes the same records into Redis
npm test                          # now the @redis scenarios run too
```

### Useful commands

| Command | What it does |
|---|---|
| `npm test` | All scenarios (needs Redis) |
| `npm run test:local` | All scenarios except `@redis` |
| `npm run test:smoke` | Only `@smoke` scenarios |
| `npm run test:headed` | Visible browser, single worker, for debugging |
| `BROWSER=firefox npm run test:local` | Pick a browser (`chromium`, `firefox`, `webkit`) |
| `npm test -- --tags "@login and not @redis"` | Any tag expression |
| `npm test -- --name "Standard user logs in"` | Run scenarios by name |
| `npm run report` | Generate **and open** the Allure report |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run clean` | Delete generated reports/results |

To pick a browser on Windows PowerShell use `$env:BROWSER="firefox"; npm run test:local`; on macOS/Linux use `BROWSER=firefox npm run test:local`. (`npm run test:headed` works everywhere via `cross-env`.)

### Configuration (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://www.saucedemo.com` | Application under test |
| `BROWSER` | `chromium` | `chromium`, `firefox` or `webkit` |
| `HEADLESS` | `true` | `false` to watch the browser |
| `SLOW_MO` | `0` | Milliseconds to slow each action |
| `TIMEOUT_MS` | `15000` | Playwright action/assertion timeout |
| `PARALLEL` | `2` | Cucumber worker processes |
| `RETRY` | `0` | Retries for failed scenarios |
| `EXCEL_PATH`, `SQLITE_PATH` | `test-data/...` | Data file locations |
| `REDIS_HOST`, `REDIS_PORT` | `127.0.0.1`, `6379` | Redis connection |

## Writing a test

**1. Write the scenario** in a `.feature` file:

```gherkin
@inventory
Scenario Outline: Products can be sorted
  When I sort the products by "<sort option>"
  Then the first product should be "<first>" and the last should be "<last>"

  Examples:
    | sort option         | first               | last                              |
    | Name (A to Z)       | Sauce Labs Backpack | Test.allTheThings() T-Shirt (Red) |
```

**2. Reuse or add a step** in `src/steps/*.steps.ts`. Steps stay thin and delegate to page objects:

```ts
When('I sort the products by {string}', async function (this: CustomWorld, option: string) {
  await this.inventoryPage.sortBy(option);
});
```

**3. Add page behaviour** if needed in `src/pages/`. Page objects hold locators and actions; assertions live in steps.

**4. Run it:** `npm run test:local -- --name "Products can be sorted"`.

Run `npx cucumber-js --dry-run` any time to check that every Gherkin step has a matching definition.

### Using data from different sources

Steps accept the source name, so the same scenario can run against all three:

```gherkin
When I log in as "standard_user" from the "<source>" data source

Examples:
  | source   |
  | excel    |
  | database |
```

Records are looked up by `key` in a *dataset*: an Excel sheet, a SQLite table or a Redis hash `dataset:key` (e.g. `HGETALL users:standard_user`). The data itself is defined once in `src/data/seed-data.ts` and written to all three by `npm run seed`. To add data: edit that file, run `npm run seed`.

To support a new source (CSV, REST API, ...) implement `DataProvider` and register it in `DataProviderFactory.ts`; no step changes needed.

## Reports

Every run writes:

- `allure-results/` raw Allure data (build the report with `npm run report`)
- `reports/cucumber-report.html` and `.json` built-in Cucumber reports

The Allure report shows pass/fail per scenario and step, tags, the environment (browser, URL, Node), a **full-page screenshot and the failing URL for every failed scenario**, and trends once published from CI.

**In CI**, each run uploads the Allure report as an artifact, and runs on `main` publish it to GitHub Pages (enable it under *Settings → Pages → Source: GitHub Actions*). Results from all three browsers are merged into one report.

## Continuous integration

`.github/workflows/ci.yml` runs on pull requests to `main`, every push/merge to `main`, nightly, and on demand:

1. **static-checks**: ESLint, TypeScript, Gherkin dry-run
2. **test**: matrix of Chromium/Firefox/WebKit, with a Redis service container, seeding, and one retry
3. **report**: merge results, build the Allure report
4. **deploy-report**: publish to GitHub Pages (main only)

See [docs/GITHUB_WORKFLOW.md](docs/GITHUB_WORKFLOW.md) for branching, PRs, issue tracking and branch protection.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Executable doesn't exist ... playwright install` | Run `npx playwright install` |
| `Redis: cannot connect ...` | Start Redis (`docker compose up -d`, then `npm run seed`) or run `npm run test:local` |
| `Excel: ... ENOENT` / `unable to open database` | Run `npm run seed` |
| `allure: command not found` | Use the npm scripts (`npm run report`), which use the local CLI; install Java if it complains |
| Intermittent failures | Raise `TIMEOUT_MS` or set `RETRY=1`; the demo site is public and occasionally slow |
