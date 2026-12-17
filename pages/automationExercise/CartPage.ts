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

    constructor(page: Page) {
        super(page);
        this.breadcrumb = page.locator('.breadcrumb .active');
        this.cartTable = page.locator('#cart_info_table');
        // One <tr> per product; the header row is in <thead>, so it's excluded.
        this.rows = this.cartTable.locator('tbody tr');
        this.emptyCartMessage = page.getByText('Cart is empty!');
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
