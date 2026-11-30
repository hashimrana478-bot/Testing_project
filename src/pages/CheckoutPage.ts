import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/**
 * SauceDemo's checkout is three screens (info -> overview -> complete).
 * They are always visited in order, so one page object covers all three.
 */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  // step one
  private readonly firstNameInput = this.byTestId('firstName');
  private readonly lastNameInput = this.byTestId('lastName');
  private readonly postalCodeInput = this.byTestId('postalCode');
  private readonly continueButton = this.byTestId('continue');
  readonly errorMessage = this.byTestId('error');

  // step two
  private readonly finishButton = this.byTestId('finish');
  private readonly subtotalLabel = this.byTestId('subtotal-label');
  private readonly taxLabel = this.byTestId('tax-label');
  private readonly totalLabel = this.byTestId('total-label');

  // confirmation
  readonly confirmationHeader = this.byTestId('complete-header');

  async fillCustomerInfo(customer: Partial<CustomerInfo>): Promise<void> {
    await this.firstNameInput.fill(customer.firstName ?? '');
    await this.lastNameInput.fill(customer.lastName ?? '');
    await this.postalCodeInput.fill(customer.postalCode ?? '');
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async subtotal(): Promise<number> {
    return parsePrice(await this.subtotalLabel.innerText());
  }

  async tax(): Promise<number> {
    return parsePrice(await this.taxLabel.innerText());
  }

  async total(): Promise<number> {
    return parsePrice(await this.totalLabel.innerText());
  }
}
