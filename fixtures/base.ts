import { test as base } from '@playwright/test';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { ShopApiClient } from '../utils/shopApiClient';

// automationexercise.com loads Google's cookie-consent dialog and Google ads.
// The dialog covers the page and blocks clicks, so these requests are cancelled.
const BLOCKED = /fundingchoicesmessages|googlesyndication|doubleclick|adservice/;

// Tells TypeScript which new fixtures this file adds, and their types.
type ShopFixtures = {
    productsPage: ProductsPage;
    productDetailPage: ProductDetailPage;
    cartPage: CartPage;
    shopApi: ShopApiClient;
};

export const test = base.extend<ShopFixtures>({
    // Overrides the built-in `page`: every test that asks for `page` gets one
    // with the blocking already in place.
    page: async ({ page }, use) => {
        await page.context().route(BLOCKED, route => route.abort());
        await use(page);
    },

    // Convenience: tests can ask for `productsPage` instead of writing
    // `new ProductsPage(page)` themselves.
    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },

    productDetailPage: async ({ page }, use) => {
        await use(new ProductDetailPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    // Built from `request` (HTTP calls, no browser), so API tests don't open a page.
    shopApi: async ({ request }, use) => {
        await use(new ShopApiClient(request));
    },
});

export { expect } from '@playwright/test';
