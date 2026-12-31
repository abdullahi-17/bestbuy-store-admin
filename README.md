# RetailOps | Operations dashboard

[Azure Kubernetes Platform](https://github.com/abdullahi-17/CST8915-FInal-Project) · [Deployment evidence](https://github.com/abdullahi-17/bestbuy-store-admin/actions/runs/49065071420)

Employees use this Vue 3 app to review pending orders, confirm fulfillment and manage the electronics catalogue. The dashboard shows the value of pending orders. For fulfilled sales, use the [Cosmos DB query](https://github.com/abdullahi-17/CST8915-FInal-Project/blob/main/analytics/revenue-by-product.sql). Analytics includes a synthetic week and a separate snapshot of the saved Azure order. Both work without a reporting server. The app has no authentication or role enforcement.

[Dashboard design and local tests](docs/handoff.md) · [Sales report contract](docs/analytics.md)

## Run locally

Use Node.js and npm in the `bestbuy-store-admin` directory. I tested the frontend with Node 22.23.1. The Dockerfile uses Node 24 for its build stage.

1. Start the Rust product service for catalogue work. Order processing also needs the Go Makeline service, its queue and its database. To place a test order, use the customer storefront and order service. The admin loads photos from its own catalogue folder.
2. Check the two service URLs in the ignored `.env.local` file. Keep the trailing slashes. These examples assume both services run locally.

   ```dotenv
   VUE_APP_PRODUCT_SERVICE_URL=http://localhost:3002/
   VUE_APP_MAKELINE_SERVICE_URL=http://localhost:3001/
   ```

3. For a fresh checkout, run `npm ci`. Start the development server with `npm run serve`. Restart it after changing environment variables.
4. Open [Overview](http://localhost:8081/#/), [Orders](http://localhost:8081/#/orders), [Products](http://localhost:8081/#/products) or [Analytics](http://localhost:8081/#/analytics). Refresh reads pending orders from storage. The Makeline worker collects messages separately.

The included Compose file references Lab 8 images and a virtual customer. Check the image versions before using it for the electronics demo. The local Vue proxy reads the service URLs above. The container uses service names from [nginx.conf](nginx.conf).

Manual product editing needs no AI keys. The form shows generation controls only when the product service reports those capabilities. Keep credentials out of frontend variables and source control.

## Check the build

```bash
npm run lint -- --no-fix
npm run build
curl -i http://localhost:8081/health
```

The build writes static files to `dist/`. Run the health check while the server is running. A successful response confirms the admin server is responding. Verify each backend separately.

## Developer checks

For a fresh checkout, run `npm ci` first. Copy [the example](.env.example) to `.env.local` only if you do not already have one. Run `make check` to verify this service and `make run` to start it with the settings above. Run `make compose-check` to validate the Compose configuration without starting containers.

## Deployment and project credits

[Service CI](.github/workflows/ci.yaml) runs on pull requests targeting main, pushes to main and manual verification. It scans the source, dependency locks and Dockerfile, runs the local checks, then builds and scans a Docker image on the runner. The image stays on the runner.

[Publish and deploy](.github/workflows/deploy.yaml) is manual. It requires main, explicit confirmation, the repository variable `ENABLE_AKS_DEPLOY=true` and a successful verification job. The rebuilt release image must pass a second scan before Docker Hub login. Leave the variable unset for the retired Azure environment. The recorded deployment above predates this change.

I adapted the Algonquin Pet Store starter code for CST8915. See [starter versions and AI assistance](https://github.com/abdullahi-17/CST8915-FInal-Project#starter-code-and-ai-use) for the original sources and my contributions.
