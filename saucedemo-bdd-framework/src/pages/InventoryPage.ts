import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

/** Builds the data-test suffix SauceDemo uses for buttons: "Sauce Labs Bike Light" -> "sauce-labs-bike-light". */
export const slugify = (productName: string): string =>
  productName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly title = this.byTestId('title');
  readonly productCards = this.page.locator('[data-test="inventory-item"]');
  readonly cartBadge = this.byTestId('shopping-cart-badge');
  private readonly cartLink = this.byTestId('shopping-cart-link');
  private readonly sortDropdown = this.byTestId('product-sort-container');
  private readonly menuButton = this.page.locator('#react-burger-menu-btn');
  private readonly logoutLink = this.byTestId('logout-sidebar-link');

  private productCard(name: string): Locator {
    return this.productCards.filter({ hasText: name });
  }

  async productNames(): Promise<string[]> {
    return this.byTestId('inventory-item-name').allInnerTexts();
  }

  async productPrices(): Promise<number[]> {
    const raw = await this.byTestId('inventory-item-price').allInnerTexts();
    return raw.map(parsePrice);
  }

  async sortBy(optionLabel: string): Promise<void> {
    await this.sortDropdown.selectOption({ label: optionLabel });
  }

  async addToCart(productName: string): Promise<void> {
    await this.byTestId(`add-to-cart-${slugify(productName)}`).click();
  }

  async removeFromCart(productName: string): Promise<void> {
    await this.removeButtonFor(productName).click();
  }

  removeButtonFor(productName: string): Locator {
    return this.byTestId(`remove-${slugify(productName)}`);
  }

  async openProduct(productName: string): Promise<void> {
    await this.productCard(productName).locator('[data-test="inventory-item-name"]').click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}
