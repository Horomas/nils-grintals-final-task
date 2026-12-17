import { test as base } from '@playwright/test';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';

// automationexercise.com loads Google's cookie-consent dialog and Google ads.
// The dialog covers the page and blocks clicks, so these requests are cancelled.
const BLOCKED = /fundingchoicesmessages|googlesyndication|doubleclick|adservice/;

// Tells TypeScript which new fixtures this file adds, and their types.
type ShopFixtures = {
    productsPage: ProductsPage;
    productDetailPage: ProductDetailPage;
    cartPage: CartPage;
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
});

export { expect } from '@playwright/test';
