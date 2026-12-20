import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import type { ShopUser } from '../../utils/generateUser';

// /checkout: delivery address summary, order comment and the Place Order button.
export class CheckoutPage extends BaseShopPage {
    readonly addressDetailsHeading: Locator;
    readonly deliveryAddress: Locator;
    readonly deliveryAddressLines: Locator;
    readonly orderCommentInput: Locator;
    readonly placeOrderButton: Locator;

    constructor(page: Page) {
        super(page);
        this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
        this.deliveryAddress = page.locator('#address_delivery');
        // One <li> per line of the address. The first <li> is the "Your delivery address" title,
        // so it's left out.
        this.deliveryAddressLines = this.deliveryAddress.locator('li:not(.address_title)');
        this.orderCommentInput = page.locator('textarea[name="message"]');
        this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
    }

    // Assertions

    // URL is /checkout and the "Address Details" heading is shown.
    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/checkout/);
        await expect(this.addressDetailsHeading).toBeVisible();
    }

    // The delivery address shows what the user entered at registration, line by line.
    async assertDeliveryAddress(user: ShopUser): Promise<void> {
        await expect(this.deliveryAddressLines).toHaveText([
            `${user.title}. ${user.firstName} ${user.lastName}`,
            user.company,
            user.address1,
            user.address2,
            `${user.city} ${user.state} ${user.zipcode}`,
            user.country,
            user.mobileNumber,
        ]);
    }

    // Actions

    async addOrderComment(comment: string): Promise<void> {
        await this.orderCommentInput.fill(comment);
    }

    async placeOrder(): Promise<void> {
        await this.placeOrderButton.click();
    }
}
