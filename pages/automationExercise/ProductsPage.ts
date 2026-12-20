import { expect, type Locator, type Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { parsePrice } from '../../utils/parsePrice';

export type ProductSummary = {
    name: string;
    price: number;
};

export class ProductsPage extends BaseShopPage {
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly allProductsHeading: Locator;
    readonly searchedProductsHeading: Locator;
    readonly productCards: Locator;
    readonly productNames: Locator;
    readonly cartModal: Locator;
    readonly continueShoppingButton: Locator;
    readonly viewCartLink: Locator;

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
        // "Added!" pop-up after Add to cart. Its button and link are searched only inside it.
        this.cartModal = page.locator('#cartModal');
        this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
        this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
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

    // Runs `navigate` (whatever opens the Products page: a goto, a navbar click...) and waits
    // until the product grid has loaded.
    // The brief specifies waiting for /api/productsList.
    // The site renders the product grid server-side in the /products
    // HTML response and does not request that API during navigation.
    async loadGridAfter(navigate: () => Promise<void>): Promise<void> {
        // Started before navigating, so the response can't arrive before we listen for it.
        const gridResponse = this.page.waitForResponse(response =>
            response.request().resourceType() === 'document' &&
            new URL(response.url()).pathname === '/products');
        await navigate();
        expect((await gridResponse).status()).toBe(200);
        // A 200 response doesn't by itself mean the grid is on screen yet.
        await expect(this.productCards.first()).toBeVisible();
    }

    async open(): Promise<void> {
        await this.loadGridAfter(() => this.goto('/products'));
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

    // Hovering slides an overlay over the card; its Add to cart button is the one to click.
    async addToCart(index: number): Promise<void> {
        const card = this.productCards.nth(index);
        await card.hover();
        await card.locator('.product-overlay').getByText('Add to cart').click();
        await expect(this.cartModal).toBeVisible();
    }

    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
        await expect(this.cartModal).toBeHidden();
    }

    async viewCartFromModal(): Promise<void> {
        await this.viewCartLink.click();
    }

    // Reads

    async getProductNames(): Promise<string[]> {
        return this.productNames.allTextContents();
    }

    async getProductSummary(index: number): Promise<ProductSummary> {
        const info = this.productCards.nth(index).locator('.productinfo');
        return {
            name: await info.locator('p').innerText(),
            price: parsePrice(await info.locator('h2').innerText()),
        };
    }
}
