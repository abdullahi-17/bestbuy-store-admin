# Proposed Store Admin sales report

RetailOps has no reporting endpoint yet. Without a configured path, the Analytics page makes no reporting request. Overview remains the source for the current pending queue. Opening Analytics does not consume queue messages.

## Proposed connection

Once a reporting API exists, configure `VUE_APP_ANALYTICS_PATH` at build time with a same-origin path such as `/reports/sales`. This example path is not deployed. The admin expects one GET request returning JSON for a reporting period selected by the server. The browser never needs an Azure key. Configure proxy routing and restrict access before deployment. The navigation link does not restrict who can read reports.

## Response fields

| Field | Type | Meaning |
| --- | --- | --- |
| currency | string | Required, CAD |
| startDate, endDate | YYYY-MM-DD | Required, inclusive calendar dates using the reporting service’s business time zone |
| updatedAt | ISO 8601 timestamp with offset | When the report was produced. The dashboard displays local time. |
| revenueCents | integer | Sum of fulfilled line totals in Canadian cents |
| fulfilledOrders | integer | Number of distinct orders completed in the period |
| categories | array | Each entry has a unique category string and revenueCents |
| daily | array | Each entry has a unique date within the period and revenueCents |
| products | array | Each entry has a unique integer productId, a name, units sold as an integer named units, and revenueCents |

Counts and amounts must be nonnegative integers. Missing or null optional fields mean unavailable. A zero is a measured value. An empty array means the report found no sales for that breakdown. Omit a breakdown if its source is missing. The chart uses consecutive dates only. A single date or a gap produces a table without a trend line.

This sample response represents a month with no sales. The app does not load it automatically.

```json
{
  "currency": "CAD",
  "startDate": "2026-01-01",
  "endDate": "2026-01-31",
  "updatedAt": null,
  "revenueCents": 0,
  "fulfilledOrders": 0,
  "categories": [],
  "daily": [],
  "products": []
}
```

## Aggregation rules

Use the first confirmed transition to Complete (status 2). A checkout event only records that an order was placed. The reporting pipeline needs a stable unique order identifier, completion time, product ID, product name, category, quantity and sale price. Deduplicate completion events before counting orders or summing item revenue. Preserve the sale price and category with the event so later catalogue changes do not alter historical sales.

Multiply unit price in cents by quantity for each item. Group the results by category to answer which categories earned the most revenue. Rank products by units sold, then revenue. Average order value is total revenue divided by the fulfilled order count, rounded to the nearest cent. With no completed orders, the average is undefined.

## What the deployed services supply

Makeline records the fulfillment time in Cosmos DB and publishes a sales event for each valid order line. Each event includes the product ID, quantity and price in cents. The [project query](https://github.com/abdullahi-17/CST8915-FInal-Project/blob/main/analytics/revenue-by-product.sql) groups the resulting records by product ID.

The events omit product names and categories. The category labels in the admin come from the current catalogue mapping, so they cannot establish which category a product belonged to at the time of sale. This proposed report needs historical category data and an API that returns the response above.
