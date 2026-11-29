import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  readonly items = this.page.locator('[data-test="inventory-item"]');
  private readonly checkoutButton = this.byTestId('checkout');
  private readonly continueShoppingButton = this.byTestId('continue-shopping');

  async itemNames(): Promise<string[]> {
    return this.byTestId('inventory-item-name').allInnerTexts();
  }

  async itemPrices(): Promise<number[]> {
    const raw = await this.byTestId('inventory-item-price').allInnerTexts();
    return raw.map(parsePrice);
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
