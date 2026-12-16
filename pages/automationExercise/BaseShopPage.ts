import type { Page } from '@playwright/test';

// Shared parent for every page object. `abstract` means it can't be used on its own,
// only extended: each page must say how to check that it's open (assertOnPage).
export abstract class BaseShopPage {
    constructor(protected readonly page: Page) {}

    async goto(path: string): Promise<void> {
        await this.page.goto(path);
    }

    abstract assertOnPage(): Promise<void>;
}
