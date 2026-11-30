import { Given, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Given('I am on the login page', async function (this: CustomWorld) {
  await this.loginPage.open();
});

// Shortcut used in Backgrounds: credentials always come from the Excel sheet.
Given('I am logged in as {string}', async function (this: CustomWorld, userKey: string) {
  const user = await this.loadRecord('excel', 'users', userKey);
  await this.loginPage.open();
  await this.loginPage.login(user.username, user.password);
  await expect(this.inventoryPage.title).toHaveText('Products');
});

Then('I should land on the products page', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/inventory\.html/);
  await expect(this.inventoryPage.title).toHaveText('Products');
});
