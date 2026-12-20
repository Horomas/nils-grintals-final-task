import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ShopHomePage extends BaseShopPage {
    readonly navbar: Locator;
    readonly productsLink: Locator;
    readonly cartLink: Locator;
    readonly signupLoginLink: Locator;
    readonly loggedInAsText: Locator;
    readonly featuresItemsHeading: Locator;
    readonly subscriptionHeading: Locator;
    readonly subscriptionEmailInput: Locator;
    readonly subscribeButton: Locator;
    readonly subscriptionSuccessAlert: Locator;

    constructor(page: Page) {
        super(page);
        // Top navigation links. Searched only inside the navbar, so links with similar
        // names elsewhere on the page (e.g. "View Product") can't match.
        this.navbar = page.locator('.shop-menu');
        this.productsLink = this.navbar.getByRole('link', { name: 'Products' });
        this.cartLink = this.navbar.getByRole('link', { name: 'Cart' });
        this.signupLoginLink = this.navbar.getByRole('link', { name: 'Signup / Login' });
        // Navbar entry shown only when logged in: "Logged in as <name>".
        this.loggedInAsText = page.getByText('Logged in as');
        this.featuresItemsHeading = page.getByRole('heading', { name: 'Features Items' });
        // Footer "Subscription" block. The site's id really is spelled "susbscribe_email".
        this.subscriptionHeading = page.getByRole('heading', { name: 'Subscription' });
        this.subscriptionEmailInput = page.locator('#susbscribe_email');
        // The button is only an arrow icon, with no text or label, so it's found by its id.
        this.subscribeButton = page.locator('#subscribe');
        // Hidden until a subscription succeeds; the site hides it again after about 3 seconds.
        this.subscriptionSuccessAlert = page.locator('#success-subscribe');
    }

    // Assertions

    // URL is the site root and the "Features Items" heading is shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL('/');
        await expect(this.featuresItemsHeading).toBeVisible();
    }

    // Actions

    async open(): Promise<void> {
        await this.goto('/');
        await this.assertOnPage();
    }

    async clickSignupLoginLink(): Promise<void> {
        await this.signupLoginLink.click();
    }

    async clickProductsLink(): Promise<void> {
        await this.productsLink.click();
    }

    async clickCartLink(): Promise<void> {
        await this.cartLink.click();
    }

    async subscribeFromFooter(email: string): Promise<void> {
        await this.subscriptionHeading.scrollIntoViewIfNeeded();
        await this.subscriptionEmailInput.fill(email);
        await this.subscribeButton.click();
    }
}
