import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { toCents } from '../utils/price';
import { CustomWorld } from '../support/world';

When('I proceed to checkout', async function (this: CustomWorld) {
  // remember what the cart said, so the overview totals can be checked against it later
  this.state.cartPrices = await this.cartPage.itemPrices();
  await this.cartPage.checkout();
});

When(
  'I enter the {string} customer details from the {string} data source',
  async function (this: CustomWorld, customerKey: string, source: string) {
    const customer = await this.loadRecord(source, 'customers', customerKey);
    await this.checkoutPage.fillCustomerInfo({
      firstName: customer.first_name,
      lastName: customer.last_name,
      postalCode: customer.postal_code,
    });
  },
);

When(
  'I enter the customer details {string}, {string} and {string}',
  async function (this: CustomWorld, firstName: string, lastName: string, postalCode: string) {
    await this.checkoutPage.fillCustomerInfo({ firstName, lastName, postalCode });
  },
);

When('I continue to the order overview', async function (this: CustomWorld) {
  await this.checkoutPage.continueToOverview();
});

When('I finish the order', async function (this: CustomWorld) {
  await this.checkoutPage.finish();
});

Then('I should see the checkout error {string}', async function (this: CustomWorld, message: string) {
  await expect(this.checkoutPage.errorMessage).toHaveText(message);
});

Then('the order item total should equal the sum of the cart prices', async function (this: CustomWorld) {
  const expected = this.state.cartPrices.reduce((sum, price) => sum + toCents(price), 0);
  expect(toCents(await this.checkoutPage.subtotal())).toBe(expected);
});

Then('the order total should be the item total plus tax', async function (this: CustomWorld) {
  const [subtotal, tax, total] = await Promise.all([
    this.checkoutPage.subtotal(),
    this.checkoutPage.tax(),
    this.checkoutPage.total(),
  ]);
  expect(toCents(total)).toBe(toCents(subtotal) + toCents(tax));
});

Then('the order should be confirmed', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/checkout-complete\.html/);
  await expect(this.checkoutPage.confirmationHeader).toHaveText('Thank you for your order!');
});
