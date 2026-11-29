import { IWorldOptions, setWorldConstructor, World } from '@cucumber/cucumber';
import { BrowserContext, Page } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { DataRecord } from '../data/DataProvider';
import { getDataProvider } from '../data/DataProviderFactory';

/** Values that steps need to hand to each other within one scenario. */
interface ScenarioState {
  cartPrices: number[];
}

/**
 * A fresh World is created for every scenario, so browser state and scenario
 * state can never leak from one test into another.
 */
export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  readonly state: ScenarioState = { cartPrices: [] };

  // Page objects are created on first use, once the page exists.
  private pages: {
    login?: LoginPage;
    inventory?: InventoryPage;
    details?: ProductDetailsPage;
    cart?: CartPage;
    checkout?: CheckoutPage;
  } = {};

  constructor(options: IWorldOptions) {
    super(options);
  }

  get loginPage(): LoginPage {
    return (this.pages.login ??= new LoginPage(this.page));
  }

  get inventoryPage(): InventoryPage {
    return (this.pages.inventory ??= new InventoryPage(this.page));
  }

  get productDetailsPage(): ProductDetailsPage {
    return (this.pages.details ??= new ProductDetailsPage(this.page));
  }

  get cartPage(): CartPage {
    return (this.pages.cart ??= new CartPage(this.page));
  }

  get checkoutPage(): CheckoutPage {
    return (this.pages.checkout ??= new CheckoutPage(this.page));
  }

  loadRecord(source: string, dataset: string, key: string): Promise<DataRecord> {
    return getDataProvider(source).getRecord(dataset, key);
  }
}

setWorldConstructor(CustomWorld);
