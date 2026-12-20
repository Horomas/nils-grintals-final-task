import { test as base } from '@playwright/test';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { CheckoutPage } from '../pages/automationExercise/CheckoutPage';
import { PaymentPage } from '../pages/automationExercise/PaymentPage';
import { PaymentConfirmationPage } from '../pages/automationExercise/PaymentConfirmationPage';
import { ShopApiClient } from '../utils/shopApiClient';

// automationexercise.com loads Google's cookie-consent dialog and Google ads.
// The dialog covers the page and blocks clicks, so these requests are cancelled.
const BLOCKED = /fundingchoicesmessages|googlesyndication|doubleclick|adservice/;

// Tells TypeScript which new fixtures this file adds, and their types.
type ShopFixtures = {
    shopHomePage: ShopHomePage;
    signupLoginPage: SignupLoginPage;
    accountCreationPage: AccountCreationPage;
    productsPage: ProductsPage;
    productDetailPage: ProductDetailPage;
    cartPage: CartPage;
    checkoutPage: CheckoutPage;
    paymentPage: PaymentPage;
    paymentConfirmationPage: PaymentConfirmationPage;
    shopApi: ShopApiClient;
};

export const test = base.extend<ShopFixtures>({
    // Overrides the built-in `page`: every test that asks for `page` gets one
    // with the blocking already in place.
    page: async ({ page }, use) => {
        await page.context().route(BLOCKED, route => route.abort());
        await use(page);
    },

    // Convenience: tests can ask for `shopHomePage` instead of writing
    // `new ShopHomePage(page)` themselves. Same for the page objects below.
    shopHomePage: async ({ page }, use) => {
        await use(new ShopHomePage(page));
    },

    signupLoginPage: async ({ page }, use) => {
        await use(new SignupLoginPage(page));
    },

    accountCreationPage: async ({ page }, use) => {
        await use(new AccountCreationPage(page));
    },

    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },

    productDetailPage: async ({ page }, use) => {
        await use(new ProductDetailPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    checkoutPage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },

    paymentPage: async ({ page }, use) => {
        await use(new PaymentPage(page));
    },

    paymentConfirmationPage: async ({ page }, use) => {
        await use(new PaymentConfirmationPage(page));
    },

    // Built from `request` (HTTP calls, no browser), so API tests don't open a page.
    shopApi: async ({ request }, use) => {
        await use(new ShopApiClient(request));
    },
});

export { expect } from '@playwright/test';
