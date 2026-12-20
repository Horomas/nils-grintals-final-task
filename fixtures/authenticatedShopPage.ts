import type { Page } from '@playwright/test';
import { test as base } from './base';
import { generateUser, type ShopUser } from '../utils/generateUser';

type AuthenticatedFixtures = {
    shopUser: ShopUser;
    authenticatedShopPage: Page;
};

// Builds on base.ts, so tests importing from here also get every fixture from there.
export const test = base.extend<AuthenticatedFixtures>({
    // A new, unique user per test. Nothing is registered yet; that happens in authenticatedShopPage.
    // `{}` = this fixture needs no other fixtures.
    shopUser: async ({}, use) => {
        await use(generateUser());
    },

    // Registers shopUser through the UI (full signup form) and hands over the logged-in page.
    // The account is deleted afterwards by a test.afterEach hook in the spec, as the brief asks.
    authenticatedShopPage: async ({ page, shopUser, signupLoginPage, accountCreationPage }, use) => {
        await signupLoginPage.open();
        await signupLoginPage.startSignup(shopUser.name, shopUser.email);
        await accountCreationPage.assertOnPage();
        await accountCreationPage.fillAccountForm(shopUser);
        await accountCreationPage.submitAccountForm();
        await accountCreationPage.continueAfterAccountCreated();
        await use(page);
    },
});

export { expect } from '@playwright/test';
