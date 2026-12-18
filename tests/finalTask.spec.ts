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

test('TC-SHOP-003 Cart: adding multiple products updates the item count', async ({ productsPage, cartPage }) => {
    // 1. Navigate to the Products page
    await productsPage.open();
    const first = await productsPage.getProductSummary(0);
    const second = await productsPage.getProductSummary(1);

    // 2. Hover over the first product and click Add to cart; in the modal click Continue Shopping
    await productsPage.addToCart(0);
    await productsPage.continueShopping();

    // 3-4. Hover over the second product and click Add to cart; in the modal click View Cart
    await productsPage.addToCart(1);
    await productsPage.viewCartFromModal();
    await cartPage.assertOnPage();

    // Expected: exactly 2 rows in the product table
    await expect(cartPage.rows).toHaveCount(2);

    // Expected: each row shows the correct name, unit price, quantity 1 and line total
    const rows = await cartPage.getRows();
    expect(rows).toEqual([
        { name: first.name, price: first.price, quantity: 1, total: first.price },
        { name: second.name, price: second.price, quantity: 1, total: second.price },
    ]);

    // Expected: the cart total equals the sum of both product prices.
    // The cart page shows no overall total, so the line totals are added up instead.
    const cartTotal = rows.reduce((sum, row) => sum + row.total, 0);
    expect(cartTotal).toBe(first.price + second.price);
});

test('TC-SHOP-004 Cart: removing a product updates the cart', async ({ page, productsPage, cartPage }) => {
    // Collects uncaught JavaScript errors from the page, for the "no error" check at the end.
    const pageErrors: Error[] = [];
    page.on('pageerror', error => pageErrors.push(error));

    // Precondition: one product in the cart (seeded via the UI)
    await productsPage.open();
    const product = await productsPage.getProductSummary(0);
    await productsPage.addToCart(0);
    await productsPage.continueShopping();

    // 1. Navigate to /view_cart
    await cartPage.open();
    await expect(cartPage.rowFor(product.name)).toHaveCount(1);

    // 2. Click the x (delete) icon in the row of the product to remove
    await cartPage.removeProduct(product.name);

    // 3. Observe the cart state
    // Expected: the deleted row is gone (toHaveCount retries until the row is removed)
    await expect(cartPage.rowFor(product.name)).toHaveCount(0);

    // Expected: the cart is now empty, so "Cart is empty!" is visible
    await expect(cartPage.emptyCartMessage).toBeVisible();

    // Expected: the page did not navigate away or throw an error
    await cartPage.assertOnPage();
    expect(pageErrors).toEqual([]);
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

test('TC-SHOP-006 API: GET /api/productsList returns a valid product list', async ({ shopApi }) => {
    // 1-2. Send GET /api/productsList and parse the JSON response
    const body = await shopApi.getProducts();

    // Expected: responseCode equals 200
    expect(body.responseCode).toBe(200);

    // Expected: products is an array with at least one element
    expect(Array.isArray(body.products)).toBe(true);
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    // Expected: each product object has id, name, price, brand, category
    for (const product of products) {
        expect(product).toMatchObject({
            id: expect.any(Number),
            name: expect.any(String),
            price: expect.any(String),
            brand: expect.any(String),
            category: expect.any(Object),
        });
    }

    // Expected: all id values are unique (a Set drops duplicates, so the sizes must match)
    const ids = products.map(product => product.id);
    expect(new Set(ids).size).toBe(ids.length);
});

test('TC-SHOP-007 API: POST /api/searchProduct returns matching results', async ({ shopApi }) => {
    // Known issue: the API search also matches on category, so "top" returns products in
    // "Tops & Shirts" whose names don't contain "top" (e.g. "Little Girls Mr. Panda Shirt").
    test.fail(true, 'Search API returns products whose name does not contain the keyword');

    // 1-2. Send POST /api/searchProduct with search_product=top and parse the JSON response
    const body = await shopApi.searchProducts('top');

    // Expected: responseCode equals 200
    expect(body.responseCode).toBe(200);

    // Expected: products array is non-empty
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    // Expected: every product name contains "top" (case-insensitive)
    const nonMatching = products.map(product => product.name).filter(name => !/top/i.test(name));
    expect(nonMatching).toEqual([]);
});

test('TC-SHOP-008 API: POST /api/searchProduct with missing parameter returns 400', async ({ shopApi }) => {
    // 1-2. Send POST /api/searchProduct with an empty body and parse the JSON response
    const body = await shopApi.searchProducts();

    // Expected: responseCode equals 400
    expect(body.responseCode).toBe(400);

    // Expected: message is present and describes the missing parameter
    expect(body.message).toMatch(/search_product parameter is missing/i);
});
