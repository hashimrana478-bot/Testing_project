import { Locator, Page } from '@playwright/test';
import { env } from '../config/env';

/**
 * Shared behaviour for every page object. Page classes expose *actions* and
 * *state*; assertions stay in the step definitions.
 */
export abstract class BasePage {
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(`${env.baseUrl}${this.path}`);
  }

  /** SauceDemo tags its elements with data-test, which is far more stable than CSS classes. */
  protected byTestId(id: string): Locator {
    return this.page.locator(`[data-test="${id}"]`);
  }

  get currentUrl(): string {
    return this.page.url();
  }
}
