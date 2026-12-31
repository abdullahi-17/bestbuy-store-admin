# Store Admin design and local tests

I developed the dashboard on `feature/admin-dashboard` in `bestbuy-store-admin`. These tests cover the local changes since `1b40d2e` and predate the AKS rollout.

## What to demonstrate

1. Open Overview. Explain that pending value is the sum of quantities multiplied by the recorded unit prices. It is work waiting for fulfillment. The five rows follow the service’s order because the records have no timestamps.
2. Find a test order by ID in Orders. Filter by quantity, review the line totals and cancel the confirmation dialog first. If you are authorized to complete the test order, capture its details before confirming.
3. Open Products. Show how the admin loads a product from Rust and displays its photo locally. Open Edit product and cancel to leave the catalogue unchanged.
4. Open Analytics and compare the synthetic week with saved order 39425. Explain why a pending order contributes no revenue and why the Azure record omits categories.

## Implementation decisions

- The navy sidebar, compact tables and mobile menu follow the approved Operations Workspace design. Vue Router uses hash URLs so refreshing `/#/products` requests the app root. A GET to `/products` still returns JSON. Plain history URLs would require coordinated page paths and an Nginx fallback.
- The admin uses relative API requests. The Vue development proxy passes through upstream status codes and returns 502 on connection failures. The existing Nginx configuration and health endpoint remain unchanged.
- Makeline returns pending orders only. The UI labels 0 as Pending, 1 as Processing and 2 as Complete. It sends the full order with status 2 to `PUT /makeline/order`, disables repeat submission and reads the order back by ID. The local queue removes it after the service confirms completion. After an uncertain result, check the saved status before retrying.
- The product form uses GET by ID, POST for creation and PUT for edits. It retains the draft on a failed save. The admin maps storefront image paths to its own `/catalogue/` directory for display. The updated Rust service saves local edits to a snapshot. Container replacement requires persistent storage.
- Product IDs 1 through 12 use the storefront’s category mapping. Other products fall back to Other unless a category is supplied. Historical reporting needs the category recorded at sale time.
- The [reporting contract](analytics.md) separates unavailable fields, measured zeroes and empty results. The admin has no reporting API or role-based access control.

## Changed files

| Area | Files in the admin repository |
| --- | --- |
| Application and routing | `public/index.html`, `public/tag.svg`, `src/main.js`, `src/App.vue`, `src/router.js`, `src/assets/styles.css`, `src/components/TopNav.vue`, `vue.config.js` |
| Queue and fulfillment | `src/views/OverviewView.vue`, `src/orders.js`, `src/components/OrderList.vue`, `OrderTable.vue`, `OrderDetail.vue`, `StatusBadge.vue` |
| Catalogue | `src/products.js`, `src/components/ProductList.vue`, `ProductDetail.vue`, `ProductForm.vue`, `ProductImage.vue`, 12 JPEGs under `public/catalogue/` |
| Reports | `src/analytics.js`, `src/views/AnalyticsView.vue`, `src/components/CategoryRevenue.vue`, `RevenueTrend.vue` |
| Documentation | `README.md`, `docs/analytics.md`, `docs/handoff.md` |
| Removed | Old pet photos, logos, placeholder and favicon under `public/`, plus `src/assets/logo.png` |

Component filenames without a directory are under `src/components/`. Package dependencies, Dockerfile, Nginx and neighbouring repositories were unchanged.

## Test record

| Check | Observed result |
| --- | --- |
| Lint and production build | Passed. Webpack flagged Dell XPS and LG TV image sizes. Browserslist reported outdated data. |
| Layout and refresh | Chromium checked eight routes at 1440, 1280, 768, 390 and 320 CSS pixels, plus 640 and 851. No page or panel overflow was detected. All routes reloaded in the built-app test. |
| Keyboard and accessibility | Checked skip navigation, Escape, menu focus and dialog cancellation. Axe 4.12.1 reported zero violations on the tested desktop and mobile states. Reduced motion was enabled during the final route checks. Manual accessibility checks remain. |
| Local services | During QA, admin health responded on 8081 and the product service on 3002 returned 12 products. The running admin reloaded Products and Analytics. Makeline on 3001 was unreachable. |
| Simulated requests | Tested fulfillment failures, read-back verification, retry, filter retention, manual product saves, rejected saves, optional AI responses and reporting states. No live product or order writes were made. |
| Packaging | All 12 photos matched the build output. Docker was reachable. The image was neither built nor run during frontend QA. |

These are observations from the review session. The temporary browser checks are not a committed automated test suite.

## Remaining checks and evidence

These optional checks cover the dashboard. Keep credentials and customer data out of screenshots.

- [ ] Capture the storefront confirmation and the corresponding test order in the admin queue. Match the items and quantities.
- [ ] Capture the pending order ID, item quantities, unit prices, subtotal and confirmation dialog before completing it.
- [ ] Capture the same order ID with Complete status and the refreshed pending queue after a live backend check.
- [ ] Capture the electronics catalogue and a successful test edit after reloading the saved product. Use a disposable test record.
- [ ] Check keyboard and screen-reader navigation, announcements and focus restoration. Capture the narrow layout at actual 200% browser zoom.
- [ ] Build and run the container with its service names resolvable. Capture the running image, port 8081 health response and a successful proxied request. Repeat against the Kubernetes deployment before removing resources.
- [x] Captured both offline reports on desktop and mobile. The platform reporting guide links the screenshots and source records.

## AI assistance during the dashboard redesign

I used OpenAI Codex to review the starter application, compare three dashboard layouts and implement the design I selected. Codex helped write Vue components, CSS, API handling and documentation. It ran build, lint and browser checks, including tests with simulated service responses. I approved the work in phases. The tests did not establish live order fulfillment, Azure reporting or deployment.
