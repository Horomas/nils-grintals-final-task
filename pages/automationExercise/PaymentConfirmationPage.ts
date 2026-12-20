import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

// /payment_done/...: shown after "Pay and Confirm Order".
export class PaymentConfirmationPage extends BaseShopPage {
    readonly orderPlacedHeading: Locator;
    readonly orderId: Locator;

    constructor(page: Page) {
        super(page);
        this.orderPlacedHeading = page.getByTestId('order-placed');
        // Text like "Order ID: 12345" (or "Order number" / "Order #").
        // Known discrepancy: the brief expects an order ID on this page, but the site doesn't
        // show one. The number in the URL (/payment_done/400) is the order total, not an ID:
        // it was 500 for a Rs. 500 product and 400 for a Rs. 400 one.
        this.orderId = page.getByText(/order\s*(id|number|#)\s*:?\s*\w+/i);
    }

    // Assertions

    // URL contains /payment_done/ and the "Order Placed!" heading is shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/payment_done\//);
        await expect(this.orderPlacedHeading).toBeVisible();
    }

    async assertOrderPlacedMessage(): Promise<void> {
        await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
    }

    async assertOrderIdVisible(): Promise<void> {
        await expect(this.orderId).toBeVisible();
    }
}
