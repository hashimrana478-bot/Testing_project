import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

When(
  'I log in as {string} from the {string} data source',
  async function (this: CustomWorld, userKey: string, source: string) {
    const user = await this.loadRecord(source, 'users', userKey);
    await this.loginPage.login(user.username, user.password);
  },
);

When(
  'I log in with username {string} and password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    await this.loginPage.login(username, password);
  },
);

Then('I should see the login error {string}', async function (this: CustomWorld, message: string) {
  await expect(this.loginPage.errorMessage).toHaveText(message);
});

When('I log out', async function (this: CustomWorld) {
  await this.inventoryPage.logout();
});

Then('I should be back on the login page', async function (this: CustomWorld) {
  await expect(this.page).not.toHaveURL(/inventory\.html/);
  await expect(this.page.locator('[data-test="login-button"]')).toBeVisible();
});

When('I open the products page without logging in', async function (this: CustomWorld) {
  await this.inventoryPage.open();
});
