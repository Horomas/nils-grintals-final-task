import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { ShopUser } from '../../utils/generateUser';

// The full registration form on /signup, opened by SignupLoginPage.startSignup().
// Name and email are already filled in from that first step.
// Also covers the "Account Created!" page the form leads to.
export class AccountCreationPage extends BaseShopPage {
    readonly accountInfoHeading: Locator;
    readonly passwordInput: Locator;
    readonly birthDaySelect: Locator;
    readonly birthMonthSelect: Locator;
    readonly birthYearSelect: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly companyInput: Locator;
    readonly address1Input: Locator;
    readonly address2Input: Locator;
    readonly countrySelect: Locator;
    readonly stateInput: Locator;
    readonly cityInput: Locator;
    readonly zipcodeInput: Locator;
    readonly mobileNumberInput: Locator;
    readonly createAccountButton: Locator;
    readonly accountCreatedHeading: Locator;
    readonly continueButton: Locator;

    constructor(page: Page) {
        super(page);
        this.accountInfoHeading = page.getByRole('heading', { name: 'Enter Account Information' });
        this.passwordInput = page.getByTestId('password');
        this.birthDaySelect = page.getByTestId('days');
        this.birthMonthSelect = page.getByTestId('months');
        this.birthYearSelect = page.getByTestId('years');
        this.firstNameInput = page.getByTestId('first_name');
        this.lastNameInput = page.getByTestId('last_name');
        this.companyInput = page.getByTestId('company');
        this.address1Input = page.getByTestId('address');
        this.address2Input = page.getByTestId('address2');
        this.countrySelect = page.getByTestId('country');
        this.stateInput = page.getByTestId('state');
        this.cityInput = page.getByTestId('city');
        this.zipcodeInput = page.getByTestId('zipcode');
        this.mobileNumberInput = page.getByTestId('mobile_number');
        this.createAccountButton = page.getByTestId('create-account');
        this.accountCreatedHeading = page.getByTestId('account-created');
        this.continueButton = page.getByTestId('continue-button');
    }

    // Locators that depend on a value

    // The "Mr." / "Mrs." radio button.
    titleRadio(title: ShopUser['title']): Locator {
        return this.page.getByRole('radio', { name: `${title}.`, exact: true });
    }

    // Assertions

    // URL is /signup and the "Enter Account Information" heading is shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/signup/);
        await expect(this.accountInfoHeading).toBeVisible();
    }

    // Actions

    async fillAccountForm(user: ShopUser): Promise<void> {
        await this.titleRadio(user.title).check();
        await this.passwordInput.fill(user.password);
        await this.birthDaySelect.selectOption(user.birthDay);
        await this.birthMonthSelect.selectOption(user.birthMonth);
        await this.birthYearSelect.selectOption(user.birthYear);
        await this.firstNameInput.fill(user.firstName);
        await this.lastNameInput.fill(user.lastName);
        await this.companyInput.fill(user.company);
        await this.address1Input.fill(user.address1);
        await this.address2Input.fill(user.address2);
        await this.countrySelect.selectOption(user.country);
        await this.stateInput.fill(user.state);
        await this.cityInput.fill(user.city);
        await this.zipcodeInput.fill(user.zipcode);
        await this.mobileNumberInput.fill(user.mobileNumber);
    }

    async submitAccountForm(): Promise<void> {
        await this.createAccountButton.click();
    }

    // "Account Created!" must show; Continue then leads to the home page, logged in.
    async continueAfterAccountCreated(): Promise<void> {
        await expect(this.accountCreatedHeading).toHaveText(/account created!/i);
        await this.continueButton.click();
        await this.page.waitForURL('/');
    }
}
