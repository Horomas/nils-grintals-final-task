import { test, expect } from '../fixtures/base';

test('TC-SHOP-002 Search: keyword search returns only matching products', async ({ productsPage }) => {
    // Known issue: search also matches on category, so "dress" returns products in
    // "Kids > Dress" whose names don't contain "dress" (e.g. "Sleeves Top and Short - Blue & Pink").
    test.fail(true, 'Search returns products whose name does not contain the keyword');

    // 1. Navigate to the Products page
    await productsPage.open();

    // 2-3. Enter "dress" in the search input and click Submit
    await productsPage.search('dress');

    // Expected: "Searched Products" heading and at least one product are shown
    await productsPage.assertSearchResultsShown();

    // Expected: every product name contains "dress" (case-insensitive)
    const names = await productsPage.getProductNames();
    const nonMatching = names.filter(name => !/dress/i.test(name));
    expect(nonMatching).toEqual([]);
});

test('TC-SHOP-005 Product detail: product information page shows correct data', async ({ productsPage, productDetailPage }) => {
    // 1. Navigate to the Products page
    await productsPage.open();

    // 2. Click "View Product" for any product in the list (the first one)
    await productsPage.viewProduct();
    await productDetailPage.assertOnPage();

    // 3. Inspect the product detail section
    // Expected: name visible and non-empty; category, price, availability, condition,
    // brand present and non-empty; Add to cart button present
    await productDetailPage.assertProductInfoShown();
});
