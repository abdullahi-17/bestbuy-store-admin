# RetailOps | Best Buy store admin

Employees use this Vue 3 app to review pending orders, confirm fulfillment and manage the electronics catalogue. The dashboard shows the value of pending orders. For fulfilled sales, use the [Cosmos DB query](https://github.com/abdullahi-17/CST8915-FInal-Project/blob/main/analytics/revenue-by-product.sql). The Analytics page still needs a reporting API. The app has no authentication or role enforcement.

[Dashboard design and local tests](docs/handoff.md) · [Proposed analytics response](docs/analytics.md)

## Run locally

Use Node.js and npm in the `bestbuy-store-admin` directory. I tested the frontend with Node 22.23.1. The Dockerfile uses Node 24 for its build stage.

1. Start the Rust product service for catalogue work. Order processing also needs the Go Makeline service, its queue and its database. To place a test order, use the customer storefront and order service. The admin loads photos from its own catalogue folder.
2. Check the two service URLs in the ignored `.env.local` file. Keep the trailing slashes. These examples assume both services run locally.

   ```dotenv
   VUE_APP_PRODUCT_SERVICE_URL=http://localhost:3002/
   VUE_APP_MAKELINE_SERVICE_URL=http://localhost:3001/
   ```

3. For a fresh checkout, run `npm ci`. Start the development server with `npm run serve`. Restart it after changing environment variables.
4. Open [Overview](http://localhost:8081/#/), [Orders](http://localhost:8081/#/orders), [Products](http://localhost:8081/#/products) or [Analytics](http://localhost:8081/#/analytics). Loading Overview or Orders asks Makeline to collect queued messages and return pending orders. Use a test environment for demos.

The included Compose file references Lab 8 images and a virtual customer. Check the image versions before using it for the electronics demo. The local Vue proxy reads the service URLs above. The container uses service names from [nginx.conf](nginx.conf).

Manual product editing needs no AI keys. The form shows generation controls only when the product service reports those capabilities. Keep credentials out of frontend variables and source control.

## Check the build

```bash
npm run lint -- --no-fix
npm run build
curl -i http://localhost:8081/health
```

The build writes static files to `dist/`. Run the health check while the server is running. A successful response confirms the admin server is responding. Verify each backend separately.

## Deployment and project credits

A push to main runs the [deployment workflow](.github/workflows/deploy.yaml). It publishes a Docker image tagged with the commit hash, updates store-admin in the retailops namespace and waits for AKS to finish the rollout. [View the recorded deployment](https://github.com/abdullahi-17/bestbuy-store-admin/actions/runs/49057244931).

I adapted the Lab 8 Algonquin Pet Store code for the CST8915 Best Buy project. The [project report](https://github.com/abdullahi-17/CST8915-FInal-Project#starter-code-and-ai-use) links the starter versions and describes how I used ChatGPT and Codex for development, testing and documentation.
