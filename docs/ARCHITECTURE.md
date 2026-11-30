# Architecture and design decisions

## Layers

```
 features/*.feature        WHAT is tested, in business language (Gherkin)
        │
 src/steps/*.steps.ts      Glue: maps each Gherkin sentence to code. Thin, no selectors.
        │
 src/pages/*.ts            HOW the UI is driven: locators and actions (Page Object Model)
        │
 Playwright                Browser automation

 src/support/              Cucumber World (per-scenario state) and hooks (browser lifecycle)
 src/data/                 Test data behind a DataProvider interface
 src/config/               Environment-driven configuration
```

A dependency only points downwards. Feature files know nothing about selectors, and page objects know nothing about Gherkin.

## Why these choices

**Playwright.** Required by the brief. It also gives auto-waiting (no manual sleeps), one API for Chromium/Firefox/WebKit, and fast isolated browser contexts.

**Cucumber.js instead of playwright-bdd or a custom runner.** Cucumber is the reference Gherkin implementation, has first-class Scenario Outline support, tag expressions, parallel workers and a formatter API that Allure plugs into. Using the standard tool means the documentation and community answers apply directly.

**TypeScript.** Page objects and data records are typed, so a renamed method or missing field fails at compile time rather than mid-run.

**Page Object Model.** Locators live in exactly one place. If SauceDemo changes a selector, one page class changes and no feature or step is touched. Page objects expose actions (`login()`, `addToCart()`) and state (`cartBadge`); *assertions stay in steps*, so a page class can be reused by both positive and negative tests.

**`data-test` attributes for locators.** They are intended for testing and don't change when styling does, unlike CSS classes or text.

**World with lazily-created page objects.** Cucumber creates a new World per scenario, so state can't leak between tests. Page objects are created on first use via getters, so steps just write `this.cartPage...`. Only small hand-offs between steps (e.g. cart prices before checkout) go in `world.state`.

**One browser per worker, one context per scenario.** Launching a browser is slow; creating a context is cheap and still gives clean cookies/storage. This keeps scenarios isolated *and* fast. Parallel workers (`PARALLEL`) each launch their own browser.

**DataProvider interface + factory (Strategy pattern).** Steps ask for a record by `(source, dataset, key)` and receive a plain `Record<string, string>`. Excel, SQLite and Redis all implement the same contract, which makes the sources interchangeable inside a Scenario Outline and makes new sources a two-step addition. Providers are cached per worker so files and connections are opened once. SQLite uses Node's built-in `node:sqlite` (no native build step, which avoids install failures on Windows) and is opened read-only, and table names are validated because SQL can't parameterise identifiers.

**One seed definition, three sources.** `src/data/seed-data.ts` is the single source of truth, so tests can prove that all sources behave the same and data can never drift between them.

**Redis scenarios are tagged `@redis`.** Redis is the only source that needs a running server. Tagging lets developers run `npm run test:local` without Docker, while CI (which has a Redis service container) runs everything.

**Environment-driven config.** Everything (browser, headless, URL, timeouts, data paths) comes from env vars with defaults, so the same code runs locally, in CI and against other environments without edits.

**Allure + Cucumber HTML.** Allure gives the visual, step-level report with attachments; the built-in HTML report is a zero-dependency fallback. Failed scenarios attach a full-page screenshot and the current URL in the `After` hook.

**CI pipeline.** Static checks run first and fail fast and cheaply (including a Gherkin `--dry-run`). Tests then fan out over a browser matrix with `fail-fast: false`, so one browser failing doesn't hide results from the others. A single `RETRY=1` absorbs network flakiness against a public site; it is not used to mask real failures, because a retried-then-passed scenario is still visible in Allure.

## Extending the framework

| To add... | Do this |
|---|---|
| A scenario | Add to a `.feature` file; reuse existing steps where possible |
| A page | New class in `src/pages` extending `BasePage`, add a getter in `world.ts` |
| A step | New function in the matching `src/steps/*.steps.ts` file |
| A browser | Add it to `BrowserName` and `launchers` (Playwright supports more channels) |
| A data source | Implement `DataProvider`, register in `DataProviderFactory` |
| A test environment | Set `BASE_URL` (and credentials in the data sources) |
| Test data | Edit `src/data/seed-data.ts`, run `npm run seed` |

## Known limitations

- The application is a public demo site, so tests depend on its availability and on its UI staying stable.
- Tests are UI-only; there is no API layer or visual regression testing yet (a natural next phase).
