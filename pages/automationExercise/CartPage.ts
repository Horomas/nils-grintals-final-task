import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { parsePrice } from '../../utils/parsePrice';

export type CartRow = {
    name: string;
    price: number;
    quantity: number;
    total: number;
};

export class CartPage extends BaseShopPage {
    readonly breadcrumb: Locator;
    readonly cartTable: Locator;
    readonly rows: Locator;
    readonly emptyCartMessage: Locator;
    readonly proceedToCheckoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.breadcrumb = page.locator('.breadcrumb .active');
        this.cartTable = page.locator('#cart_info_table');
        // One <tr> per product; the header row is in <thead>, so it's excluded.
        this.rows = this.cartTable.locator('tbody tr');
        this.emptyCartMessage = page.getByText('Cart is empty!');
        // An <a> without an href, so it has no "link" role; found by its text instead.
        this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    }

    // Locators that depend on a value

    // The table row whose text contains the product name.
    rowFor(productName: string): Locator {
        return this.rows.filter({ hasText: productName });
    }

    // Assertions

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/view_cart/);
        await expect(this.breadcrumb).toHaveText('Shopping Cart');
    }

    // Actions

    async open(): Promise<void> {
        await this.goto('/view_cart');
        await this.assertOnPage();
    }

    // The x icon has no text or label, so it's found by its class inside the product's row.
    async removeProduct(productName: string): Promise<void> {
        await this.rowFor(productName).locator('.cart_quantity_delete').click();
    }

    // For a logged-in user this opens /checkout.
    async proceedToCheckout(): Promise<void> {
        await this.proceedToCheckoutButton.click();
    }

    // Reads

    // Reads every row's cells into plain values, in table order.
    async getRows(): Promise<CartRow[]> {
        const result: CartRow[] = [];
        for (const row of await this.rows.all()) {
            result.push({
                name: await row.locator('.cart_description h4').innerText(),
                price: parsePrice(await row.locator('.cart_price').innerText()),
                quantity: Number(await row.locator('.cart_quantity').innerText()),
                total: parsePrice(await row.locator('.cart_total').innerText()),
            });
        }
        return result;
    }
}
