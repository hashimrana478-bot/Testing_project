import { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser, chromium, expect, firefox, webkit } from '@playwright/test';
import { env } from '../config/env';
import { disposeDataProviders } from '../data/DataProviderFactory';
import { logger } from '../utils/logger';
import { CustomWorld } from './world';

const launchers = { chromium, firefox, webkit };

// Cucumber's own step timeout should be looser than Playwright's per-action timeout.
setDefaultTimeout(env.timeout * 4);
expect.configure({ timeout: env.timeout });

// With PARALLEL > 1 Cucumber runs this once per worker, so each worker owns one browser.
let browser: Browser;

BeforeAll(async function () {
  browser = await launchers[env.browser].launch({ headless: env.headless, slowMo: env.slowMo });
  logger.info(`Launched ${env.browser} (headless=${env.headless}) against ${env.baseUrl}`);
});

Before(async function (this: CustomWorld) {
  // New context per scenario = clean cookies/storage without paying for a new browser
  this.context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(env.timeout);
});

After(async function (this: CustomWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    // Both end up in the Allure report next to the failing step
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, 'image/png');
    await this.attach(`Failed on: ${this.page.url()}`, 'text/plain');
    logger.error(`FAILED: ${pickle.name}`);
  }
  await this.context.close();
});

AfterAll(async function () {
  await disposeDataProviders();
  await browser?.close();
});
