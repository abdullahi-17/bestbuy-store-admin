# RetailOps | Best Buy store admin

Employees use this Vue 3 app to review pending orders, confirm fulfillment and manage the electronics catalogue. Managers can open Analytics to review fulfilled sales once a reporting source is connected. The app has no authentication or role enforcement.

[Project handoff and test results](docs/handoff.md) · [Proposed analytics response](docs/analytics.md)

## Run locally

Use Node.js and npm in the `bestbuy-store-admin` directory. The frontend was tested with Node 22.23.1. The Dockerfile uses Node 24 for its build stage.

1. Start the Rust product service for catalogue work. Order processing also needs the Go makeline service, its queue and its database. To place a test order, use the customer storefront and order service. The admin bundles its own catalogue images.
2. Check the two service URLs in the ignored `.env.local` file. Keep the trailing slashes. These examples assume both services run locally.

   ```dotenv
   VUE_APP_PRODUCT_SERVICE_URL=http://localhost:3002/
   VUE_APP_MAKELINE_SERVICE_URL=http://localhost:3001/
   ```

3. For a fresh checkout, run `npm ci`. Start the development server with `npm run serve`. Restart it after changing environment variables.
4. Open [Overview](http://localhost:8081/#/), [Orders](http://localhost:8081/#/orders), [Products](http://localhost:8081/#/products) or [Analytics](http://localhost:8081/#/analytics). Loading Overview or Orders asks makeline to collect queued messages and return pending orders. Use a test environment for demos.

The included Compose file references Lab 8 images and a virtual customer. Check the image versions before using it for the electronics demo. The local Vue proxy reads the service URLs above. The container uses service names from [nginx.conf](nginx.conf).

Manual product editing needs no AI keys. The form shows generation controls only when the product service reports those capabilities. Keep credentials out of frontend variables and source control.

## Check the build

```bash
npm run lint -- --no-fix
npm run build
curl -i http://localhost:8081/health
```

The build writes static files to `dist/`. Run the health check while the server is running. A successful response confirms the admin server is responding. Verify each backend separately.

Analytics stays disconnected unless a reporting path is configured at build time. See the [reporting contract](docs/analytics.md) before enabling it.
