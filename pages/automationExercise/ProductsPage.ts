import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ProductsPage extends BaseShopPage {
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly allProductsHeading: Locator;
    readonly searchedProductsHeading: Locator;
    readonly productCards: Locator;
    readonly productNames: Locator;

    constructor(page: Page) {
        super(page);
        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');
        this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
        this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
        // Scoped to the results section; other parts of the site reuse this class.
        this.productCards = page.locator('.features_items .product-image-wrapper');
        // Each card has the name twice; .productinfo is the always-visible copy.
        this.productNames = this.productCards.locator('.productinfo p');
    }

    // Assertions

    async assertOnPage(): Promise<void> {
        await expect(this.page).toHaveURL(/\/products/);
        await expect(this.allProductsHeading).toBeVisible();
    }

    async assertSearchResultsShown(): Promise<void> {
        await expect(this.searchedProductsHeading).toBeVisible();
        await expect(this.productCards).not.toHaveCount(0);
    }

    // Actions

    async open(): Promise<void> {
        await this.goto('/products');
        await this.assertOnPage();
    }

    async search(keyword: string): Promise<void> {
        await this.searchInput.fill(keyword);
        await this.searchButton.click();
    }

    // index 0 = first card in the grid
    async viewProduct(index = 0): Promise<void> {
        await this.productCards.nth(index).getByRole('link', { name: 'View Product' }).click();
    }

    // Reads

    async getProductNames(): Promise<string[]> {
        return this.productNames.allTextContents();
    }
}
