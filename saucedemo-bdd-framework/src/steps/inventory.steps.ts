import { DataTable, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Then('I should see {int} products', async function (this: CustomWorld, count: number) {
  await expect(this.inventoryPage.productCards).toHaveCount(count);
});

When('I sort the products by {string}', async function (this: CustomWorld, option: string) {
  await this.inventoryPage.sortBy(option);
});

Then(
  'the first product should be {string} and the last should be {string}',
  async function (this: CustomWorld, first: string, last: string) {
    const names = await this.inventoryPage.productNames();
    expect(names[0]).toBe(first);
    expect(names[names.length - 1]).toBe(last);
  },
);

Then('the product prices should be in {word} order', async function (this: CustomWorld, order: string) {
  const prices = await this.inventoryPage.productPrices();
  const expected = [...prices].sort((a, b) => (order === 'ascending' ? a - b : b - a));
  expect(prices).toEqual(expected);
});

When('I add {string} to the cart', async function (this: CustomWorld, product: string) {
  await this.inventoryPage.addToCart(product);
});

// Expects a one-column table with a "product" header
When('I add these products to the cart:', async function (this: CustomWorld, table: DataTable) {
  for (const { product } of table.hashes()) {
    await this.inventoryPage.addToCart(product);
  }
});

When('I remove {string} from the cart', async function (this: CustomWorld, product: string) {
  await this.inventoryPage.removeFromCart(product);
});

Then('the cart badge should show {int}', async function (this: CustomWorld, count: number) {
  await expect(this.inventoryPage.cartBadge).toHaveText(String(count));
});

Then('the cart badge should not be shown', async function (this: CustomWorld) {
  await expect(this.inventoryPage.cartBadge).toHaveCount(0);
});

When('I open the details of {string}', async function (this: CustomWorld, product: string) {
  await this.inventoryPage.openProduct(product);
});

Then('I should see the product details for {string}', async function (this: CustomWorld, product: string) {
  await expect(this.page).toHaveURL(/inventory-item\.html/);
  await expect(this.productDetailsPage.name).toHaveText(product);
  await expect(this.productDetailsPage.description).not.toBeEmpty();
  await expect(this.productDetailsPage.price).toContainText('$');
});

When('I open the cart', async function (this: CustomWorld) {
  await this.inventoryPage.openCart();
});

Then('the cart should contain:', async function (this: CustomWorld, table: DataTable) {
  const expected = table.hashes().map((row) => row.product);
  await expect(this.cartPage.items).toHaveCount(expected.length);
  expect((await this.cartPage.itemNames()).sort()).toEqual([...expected].sort());
});

Then('the cart should be empty', async function (this: CustomWorld) {
  await expect(this.cartPage.items).toHaveCount(0);
});
