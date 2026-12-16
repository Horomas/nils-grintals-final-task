import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ProductDetailPage extends BaseShopPage {
    readonly productInfo: Locator;
    readonly productName: Locator;
    readonly category: Locator;
    readonly price: Locator;
    readonly addToCartButton: Locator;
    readonly availability: Locator;
    readonly condition: Locator;
    readonly brand: Locator;

    constructor(page: Page) {
        super(page);
        // Everything below is scoped to the product info block on the right of the page.
        this.productInfo = page.locator('.product-information');
        this.productName = this.productInfo.getByRole('heading');
        this.category = this.productInfo.locator('p', { hasText: 'Category:' });
        this.price = this.productInfo.getByText(/^Rs\./);
        this.addToCartButton = this.productInfo.getByRole('button', { name: 'Add to cart' });
        this.availability = this.productInfo.locator('p', { hasText: 'Availability:' });
        this.condition = this.productInfo.locator('p', { hasText: 'Condition:' });
        this.brand = this.productInfo.locator('p', { hasText: 'Brand:' });
    }

    // Assertions

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/product_details\/\d+/);
        await expect(this.productInfo).toBeVisible();
    }

    // Each field must show its label followed by a value (\S = at least one non-space character).
    async assertProductInfoShown(): Promise<void> {
        await expect(this.productName).toBeVisible();
        await expect(this.productName).not.toBeEmpty();
        await expect(this.category).toHaveText(/Category:\s*\S/);
        await expect(this.price).toHaveText(/Rs\.\s*\d+/);
        await expect(this.availability).toHaveText(/Availability:\s*\S/);
        await expect(this.condition).toHaveText(/Condition:\s*\S/);
        await expect(this.brand).toHaveText(/Brand:\s*\S/);
        await expect(this.addToCartButton).toBeVisible();
    }
}
