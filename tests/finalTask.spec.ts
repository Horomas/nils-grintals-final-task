import { test, expect } from '../fixtures/authenticatedShopPage';
import { generateCardDetails } from '../utils/generateCardDetails';
import { epic, feature, story, severity, Severity } from 'allure-js-commons';

test.describe('Tests that register an account', () => {
    // Deletes the account the test registered (in the test itself, or through authenticatedShopPage).
    // `shopUser` here is the same user the test got: a fixture is created once per test and
    // shared by the test and its hooks. Runs even when the test fails.
    test.afterEach(async ({ shopUser, shopApi }) => {
        await shopApi.deleteAccount(shopUser.email, shopUser.password);
        expect(await shopApi.verifyLogin(shopUser.email, shopUser.password)).toBe(false);
    });

    test('TC-SHOP-001 Happy path: full shopping flow (register -> browse -> checkout)', async ({ shopUser, shopHomePage, signupLoginPage, accountCreationPage, productsPage, cartPage, checkoutPage, paymentPage, paymentConfirmationPage }) => {
        await epic('Shopping');
        await feature('Checkout');
        await story('Full E2E flow');
        await severity(Severity.CRITICAL);

        // Precondition: no account exists for the generated email. shopUser is a fresh, unique
        // user that nothing has registered yet. This test registers it through the steps below.

        // 1. Navigate to / (home page)
        await shopHomePage.open();

        // 2. Click "Signup / Login" in the navigation
        await shopHomePage.clickSignupLoginLink();
        await signupLoginPage.assertOnPage();

        // 3. In the New User Signup form, enter a unique name and email, then click Signup
        await signupLoginPage.startSignup(shopUser.name, shopUser.email);

        // 4. Fill in the account creation form and click Create Account
        await accountCreationPage.assertOnPage();
        await accountCreationPage.fillAccountForm(shopUser);
        await accountCreationPage.submitAccountForm();

        // 5. Verify the "Account Created!" page is shown, then click Continue
        await accountCreationPage.continueAfterAccountCreated();

        // 6. Confirm the navbar shows "Logged in as <username>"
        await expect(shopHomePage.loggedInAsText).toHaveText(`Logged in as ${shopUser.name}`);

        // 7. Navigate to the Products page
        await productsPage.loadGridAfter(() => shopHomePage.clickProductsLink());
        await productsPage.assertOnPage();

        // 8. Hover over the first product card and click Add to cart
        await productsPage.addToCart(0);

        // 9. In the modal, click View Cart
        await productsPage.viewCartFromModal();
        await cartPage.assertOnPage();

        // 10. On the cart page, click Proceed To Checkout
        await cartPage.proceedToCheckout();

        // 11. Verify the delivery address matches the address entered at registration, then click Place Order
        await checkoutPage.assertOnPage();
        await checkoutPage.assertDeliveryAddress(shopUser);
        await checkoutPage.placeOrder();

        // 12. Fill in card details (name, number, CVC, expiry) and click Pay and Confirm Order
        await paymentPage.assertOnPage();
        await paymentPage.fillCardDetails(generateCardDetails(shopUser.name));
        await paymentPage.payAndConfirmOrder();

        // Expected: "Order Placed!" confirmation message is displayed
        await paymentConfirmationPage.assertOrderPlacedMessage();

        // Expected: URL contains /payment_done/
        await paymentConfirmationPage.assertOnPage();

        // Expected: the order ID is visible on the confirmation page.
        // Known discrepancy between the brief and the site: the confirmation page shows no
        // order ID, so this check fails. It's kept as written instead of checking something
        // else (the number in the URL is the order total, not an ID).
        // test.fail() only takes effect from here on, so a failure in any step above still
        // fails the test normally. If the site starts showing an order ID, the test fails
        // as "expected to fail, but passed".
        test.fail(true, 'Order ID is missing from the confirmation page');
        await paymentConfirmationPage.assertOrderIdVisible();
    });

    test('TC-SHOP-010 Session: authenticated user is redirected away from the login page', async ({ authenticatedShopPage, signupLoginPage, shopHomePage, shopUser }) => {
        await epic('Auth');
        await feature('Session');
        await story('Redirect logged-in user');
        await severity(Severity.MINOR);

        // Precondition: authenticatedShopPage has already signed the user up and logged them in.
        // The page objects share that same browser tab.

        // 1. With an authenticated page, navigate directly to /login
        await signupLoginPage.navigateToLogin();

        // 2. Wait for navigation to settle + Expected: the final URL is / (home page), not /login.
        // toHaveURL retries until the redirect lands, so no separate waitForURL is needed.
        await expect(authenticatedShopPage).toHaveURL('/');

        // Expected: the navbar shows "Logged in as <username>"
        await expect(shopHomePage.loggedInAsText).toHaveText(`Logged in as ${shopUser.name}`);
    });
});

test('TC-SHOP-002 Search: keyword search returns only matching products', async ({ productsPage }) => {
    await epic('Shopping');
    await feature('Product Search');
    await story('Keyword search');
    await severity(Severity.NORMAL);

    // 1. Navigate to the Products page
    await productsPage.open();

    // 2-3. Enter "dress" in the search input and click Submit
    await productsPage.search('dress');

    // Expected: "Searched Products" heading and at least one product are shown
    await productsPage.assertSearchResultsShown();

    // Expected: every product name contains "dress" (case-insensitive)
    const names = await productsPage.getProductNames();
    const nonMatching = names.filter(name => !/dress/i.test(name));
    // Known issue: search also matches on category, so "dress" returns products in
    // "Kids > Dress" whose names don't contain "dress" (e.g. "Sleeves Top and Short - Blue & Pink").
    // Marked here, not at the top, so the steps above still fail the test normally.
    test.fail(true, 'Search returns products whose name does not contain the keyword');
    expect(nonMatching).toEqual([]);
});

test('TC-SHOP-003 Cart: adding multiple products updates the item count', async ({ productsPage, cartPage }) => {
    await epic('Shopping');
    await feature('Cart');
    await story('Add multiple products');
    await severity(Severity.NORMAL);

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
    await epic('Shopping');
    await feature('Cart');
    await story('Remove product');
    await severity(Severity.NORMAL);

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
    // Expected: the deleted row is gone.
    // Removing the only product leaves no cart total to recalculate.
    // Poll until the cart contains zero product rows.
    await expect.poll(() => cartPage.rows.count()).toBe(0);

    // Expected: the cart is now empty, so "Cart is empty!" is visible
    await expect(cartPage.emptyCartMessage).toBeVisible();

    // Expected: the page did not navigate away or throw an error
    await cartPage.assertOnPage();
    expect(pageErrors).toEqual([]);
});

test('TC-SHOP-005 Product detail: product information page shows correct data', async ({ productsPage, productDetailPage }) => {
    await epic('Shopping');
    await feature('Product Detail');
    await story('View product info');
    await severity(Severity.MINOR);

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
    await epic('API');
    await feature('Products API');
    await story('List all products');
    await severity(Severity.CRITICAL);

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
    await epic('API');
    await feature('Products API');
    await story('Search products');
    await severity(Severity.NORMAL);

    // 1-2. Send POST /api/searchProduct with search_product=top and parse the JSON response
    const body = await shopApi.searchProducts('top');

    // Expected: responseCode equals 200
    expect(body.responseCode).toBe(200);

    // Expected: products array is non-empty
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    // Expected: every product name contains "top" (case-insensitive)
    const nonMatching = products.map(product => product.name).filter(name => !/top/i.test(name));
    // Known issue: the API search also matches on category, so "top" returns products in
    // "Tops & Shirts" whose names don't contain "top" (e.g. "Little Girls Mr. Panda Shirt").
    // Marked here, not at the top, so the checks above still fail the test normally.
    test.fail(true, 'Search API returns products whose name does not contain the keyword');
    expect(nonMatching).toEqual([]);
});

test('TC-SHOP-008 API: POST /api/searchProduct with missing parameter returns 400', async ({ shopApi }) => {
    await epic('API');
    await feature('Products API');
    await story('Missing parameter');
    await severity(Severity.MINOR);

    // 1-2. Send POST /api/searchProduct with an empty body and parse the JSON response
    const body = await shopApi.searchProducts();

    // Expected: responseCode equals 400
    expect(body.responseCode).toBe(400);

    // Expected: message is present and describes the missing parameter
    expect(body.message).toMatch(/search_product parameter is missing/i);
});

test('TC-SHOP-009 Subscription: subscribing from the footer shows a success message', async ({ shopHomePage }) => {
    await epic('Marketing');
    await feature('Newsletter');
    await story('Footer subscription');
    await severity(Severity.MINOR);

    // 1. Navigate to / (home page)
    await shopHomePage.open();

    // 2-4. Scroll to the footer Subscription section, enter a valid email and click the arrow button
    await shopHomePage.subscribeFromFooter('test.subscriber@example.com');

    // Expected: "You have been successfully subscribed!" is visible.
    // The site hides it again after about 3 seconds; toBeVisible checks straight away and retries, so it is caught.
    await expect(shopHomePage.subscriptionSuccessAlert).toBeVisible();
    await expect(shopHomePage.subscriptionSuccessAlert).toHaveText('You have been successfully subscribed!');

    // Expected: the input is cleared OR a visible confirmation replaces it.
    // The site keeps the email in the input, so the visible confirmation above covers this point.
});
