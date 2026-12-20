import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

// /login holds two forms side by side: "Login to your account" and "New User Signup!".
// The site marks its form fields with data-qa attributes, which getByTestId reads (see testIdAttribute in the config).
export class SignupLoginPage extends BaseShopPage {
    readonly loginHeading: Locator;
    readonly loginEmailInput: Locator;
    readonly loginPasswordInput: Locator;
    readonly loginButton: Locator;
    readonly signupHeading: Locator;
    readonly signupNameInput: Locator;
    readonly signupEmailInput: Locator;
    readonly signupButton: Locator;

    constructor(page: Page) {
        super(page);
        this.loginHeading = page.getByRole('heading', { name: 'Login to your account' });
        this.loginEmailInput = page.getByTestId('login-email');
        this.loginPasswordInput = page.getByTestId('login-password');
        this.loginButton = page.getByTestId('login-button');
        this.signupHeading = page.getByRole('heading', { name: 'New User Signup!' });
        this.signupNameInput = page.getByTestId('signup-name');
        this.signupEmailInput = page.getByTestId('signup-email');
        this.signupButton = page.getByTestId('signup-button');
    }

    // Assertions

    // URL is /login and both form headings are shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/login/);
        await expect(this.loginHeading).toBeVisible();
        await expect(this.signupHeading).toBeVisible();
    }

    // Actions

    // Only navigates; doesn't assume where you end up (a logged-in user gets redirected to /).
    async navigateToLogin(): Promise<void> {
        await this.goto('/login');
    }

    // Navigates and checks the login page actually opened.
    async open(): Promise<void> {
        await this.navigateToLogin();
        await this.assertOnPage();
    }

    // First half of signup: name + email. The site then opens the full form on /signup.
    async startSignup(name: string, email: string): Promise<void> {
        await this.signupNameInput.fill(name);
        await this.signupEmailInput.fill(email);
        await this.signupButton.click();
    }

    // After a successful login the site redirects to the home page.
    async login(email: string, password: string): Promise<void> {
        await this.loginEmailInput.fill(email);
        await this.loginPasswordInput.fill(password);
        await this.loginButton.click();
        await this.page.waitForURL('/');
    }
}
