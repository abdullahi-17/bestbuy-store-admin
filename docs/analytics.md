# Store Admin sales reports

Open `/#/analytics` to switch between two bundled reports. The browser reads only the selected JSON file. It never needs a queue connection or cloud credentials.

| Report | Data source | Expected result |
| --- | --- | --- |
| Sample week | [Synthetic sales](../public/reports/sample-week.json) | Seven fulfilled orders, 16 units, $8,889.84 CAD and $1,269.98 average order value |
| Azure record | [Saved order 39425](../public/reports/order-39425.json) | Three units, $2,699.97 CAD and no recorded category breakdown |

These are read-only snapshots. The platform [report generator](https://github.com/abdullahi-17/CST8915-FInal-Project/blob/main/analytics/reports.py) checks each sale against the original fulfilled line. It exports only aggregate values and product labels. Run `make check` here to test both reports, including one-cent discrepancies. Run `make reports-check` from the platform repository to compare the exports with their sources.

## Optional reporting endpoint

Setting `VUE_APP_ANALYTICS_PATH` to a same-origin path at build time replaces the snapshot selector with that data source. An endpoint must serve the JSON contract below, restrict access and avoid redirects. No reporting endpoint is deployed. A failed request shows an error and retry button. It never substitutes synthetic results for a failed endpoint.

## Response fields

| Field | Type | Meaning |
| --- | --- | --- |
| currency | string | Required, CAD |
| startDate, endDate | YYYY-MM-DD | Required, inclusive calendar dates using the reporting service’s business time zone |
| timeZone | Optional string | Both local reports use America/Toronto for calendar dates |
| updatedAt | ISO 8601 timestamp with offset | When the report was produced. The dashboard displays local time. |
| revenueCents | integer | Sum of fulfilled line totals in Canadian cents |
| fulfilledOrders | integer | Number of distinct orders completed in the period |
| categories | array | Each entry has a unique category string and revenueCents |
| daily | array | Each entry has a unique date within the period and revenueCents |
| products | array | Each entry has a unique integer productId, a name, units sold as an integer named units, and revenueCents |

Counts and amounts must be nonnegative integers. Missing or null optional fields mean unavailable. A zero is a measured value. An empty array means the report found no sales for that breakdown. Omit a breakdown if its source is missing. The chart uses consecutive dates only. A single date or a gap produces a table without a trend line.

Each supplied breakdown must sum to the reported revenue. A report with zero fulfilled orders cannot contain positive revenue. The following example represents a month with no sales.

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

The events omit product names and categories. The category labels in the admin come from the current catalogue mapping, so they cannot establish which category a product belonged to at the time of sale. The Azure snapshot therefore omits categories and uses product labels from the documented order. Only the synthetic report has a category on every sale.
