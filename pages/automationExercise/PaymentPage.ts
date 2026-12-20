import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { CardDetails } from '../../utils/generateCardDetails';

// /payment: the card form and the "Pay and Confirm Order" button.
export class PaymentPage extends BaseShopPage {
    readonly paymentHeading: Locator;
    readonly nameOnCardInput: Locator;
    readonly cardNumberInput: Locator;
    readonly cvcInput: Locator;
    readonly expiryMonthInput: Locator;
    readonly expiryYearInput: Locator;
    readonly payAndConfirmButton: Locator;

    constructor(page: Page) {
        super(page);
        this.paymentHeading = page.getByRole('heading', { name: 'Payment' });
        this.nameOnCardInput = page.getByTestId('name-on-card');
        this.cardNumberInput = page.getByTestId('card-number');
        this.cvcInput = page.getByTestId('cvc');
        this.expiryMonthInput = page.getByTestId('expiry-month');
        this.expiryYearInput = page.getByTestId('expiry-year');
        this.payAndConfirmButton = page.getByTestId('pay-button');
    }

    // Assertions

    // URL is /payment and the "Payment" heading is shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/payment$/);
        await expect(this.paymentHeading).toBeVisible();
    }

    // Actions

    async fillCardDetails(card: CardDetails): Promise<void> {
        await this.nameOnCardInput.fill(card.nameOnCard);
        await this.cardNumberInput.fill(card.cardNumber);
        await this.cvcInput.fill(card.cvc);
        await this.expiryMonthInput.fill(card.expiryMonth);
        await this.expiryYearInput.fill(card.expiryYear);
    }

    async payAndConfirmOrder(): Promise<void> {
        await this.payAndConfirmButton.click();
    }
}
