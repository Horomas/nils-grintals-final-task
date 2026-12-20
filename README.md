# Automation Exercise shopping flow

Ten Playwright tests in TypeScript cover [Automation Exercise](https://automationexercise.com). Seven use Chromium and three call the shop API directly. The checkout test registers a shopper, adds a product, verifies the delivery address and pays with test card details.

Seven tests passed and three failed as expected in the local run. Playwright reported 10 passed because the three failed assertions matched their declared outcomes.

## Run locally

Install Node.js with npm, then run these commands from the repository root. The tests need access to the live practice site. No existing shop account is required.

```bash
npm install
npx playwright install chromium
npm test
```

The `test` script runs the `automation-exercise` project. To watch checkout alone in Chromium, use the test ID and `--headed`.

```bash
npm test -- --grep TC-SHOP-001 --headed
```

## Expected failures

These tests call `test.fail()` immediately before their final assertion. Earlier failures still break the run. For example, TC-SHOP-001 must verify `Order Placed!` and the `/payment_done/` URL before reaching the marker.

| Test | Required result | Observed behaviour |
|---|---|---|
| TC-SHOP-001 · Checkout | A visible order ID | The page shows no ID. The URL suffix matched the order amount in two runs (Rs. 400 and Rs. 500), so the test looks for a separate ID on the page. |
| TC-SHOP-002 · Browser search | Every result name contains `dress` | Searching for `dress` also returns `Sleeves Top and Short - Blue & Pink` from the `Kids > Dress` category. |
| TC-SHOP-007 · API search | Every result name contains `top` | Posting `search_product=top` to `/api/searchProduct` also returns `Little Girls Mr. Panda Shirt` from `Tops & Shirts`. |

An unexpected pass fails the run. Confirm the site now meets the requirement before removing the marker.

Once reached, the marker changes the expected outcome of the whole test. Check account cleanup in TC-SHOP-001 separately because the expected failure can mask an error in `afterEach`.

## Product grid and cart checks

### Product grid

The brief specifies `waitForResponse` on `/api/productsList`. The browser network log showed that opening `/products` directly or clicking **Products** loads the grid in the page HTML. Neither route calls that API. The UI tests use `waitForResponse` on the `/products` document instead. TC-SHOP-006 calls `GET /api/productsList` directly to check the product fields and ID uniqueness.

### Cart totals

TC-SHOP-003 checks each product's name, unit price, quantity and line total. The cart has no separate grand total, so the test compares the sum of the displayed line totals with the sum of the prices recorded on the Products page.

TC-SHOP-004 removes the only item, leaving no total to display. The test polls until the cart has zero product rows, checks `Cart is empty!` and verifies that the page stays on `/view_cart` without uncaught JavaScript errors.

## Reports

Each test records its Allure epic, feature, story and severity.

| Report | Command |
|---|---|
| Playwright HTML | `npx playwright show-report` |
| Allure | `npx allure serve allure-results` |

The project includes the Allure 2 command-line tool, which needs Java 8 or later installed.

## GitHub Actions

[The workflow](.github/workflows/playwright.yml) runs on pushes and pull requests to `main`, and can also be started manually from the repository's **Actions** tab.

It runs `automation-exercise` through a project matrix on Ubuntu with Node.js 22. Each job installs the locked npm dependencies and Chromium, checks TypeScript, then runs the tests against the live practice site. No GitHub secrets or existing shop account are needed.

CI uses one worker, retries unexpected failures up to twice, and rejects `test.only`. The three documented expected failures keep their existing behaviour. The suite has a ten-minute limit so reports can finish before the twenty-minute job limit.

The run uploads these artifacts for fourteen days, including when tests fail:

- `playwright-report-automation-exercise`: the HTML report and any failure screenshots, traces and error details.
- `allure-results-automation-exercise`: raw Allure results. After downloading and extracting them, run `npx allure serve <extracted-results-directory>` to view the report.

## Project layout

- [tests/finalTask.spec.ts](tests/finalTask.spec.ts) contains all ten cases, including product details, missing search parameters, footer subscription and the authenticated login redirect.
- [pages/automationExercise/](pages/automationExercise/) contains the page objects and their shared base class.
- [fixtures/authenticatedShopPage.ts](fixtures/authenticatedShopPage.ts) registers a new shopper through the UI for TC-SHOP-010. TC-SHOP-001 performs registration in the test itself.
- [utils/shopApiClient.ts](utils/shopApiClient.ts) wraps the product and account APIs. The `afterEach` hook for TC-SHOP-001 and TC-SHOP-010 deletes the account and checks that its credentials no longer work.
