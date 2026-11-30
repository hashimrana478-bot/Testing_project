import { BasePage } from './BasePage';

export class ProductDetailsPage extends BasePage {
  // Product pages look like /inventory-item.html?id=4, so there is no fixed path to open directly.
  protected readonly path = '/inventory-item.html';

  readonly name = this.byTestId('inventory-item-name');
  readonly description = this.byTestId('inventory-item-desc');
  readonly price = this.byTestId('inventory-item-price');
  private readonly backButton = this.byTestId('back-to-products');

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
