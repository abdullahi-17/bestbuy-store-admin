// Only a same-origin reporting path can be configured in the browser build.
export const reportPath = process.env.VUE_APP_ANALYTICS_PATH || ''
export const snapshots = {
  week: '/reports/sample-week.json',
  archive: '/reports/order-39425.json'
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0
}

function day(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
}

function rows(list, key, valid) {
  if (list == null) return true
  return Array.isArray(list) && list.every(row => row && count(row.revenueCents) && valid(row)) &&
    new Set(list.map(row => row[key])).size === list.length
}

export function validateReport(report) {
  if (!report || report.currency !== 'CAD' || !day(report.startDate) ||
      !day(report.endDate) || report.endDate < report.startDate ||
      (report.updatedAt != null && (typeof report.updatedAt !== 'string' ||
        !Number.isFinite(Date.parse(report.updatedAt)))) ||
      (report.revenueCents != null && !count(report.revenueCents)) ||
      (report.fulfilledOrders != null && !count(report.fulfilledOrders)) ||
      !rows(report.categories, 'category', row => typeof row.category === 'string' && row.category.trim()) ||
      !rows(report.products, 'productId', row => count(row.productId) && count(row.units) &&
        typeof row.name === 'string' && row.name.trim()) ||
      !rows(report.daily, 'date', row => day(row.date) &&
        row.date >= report.startDate && row.date <= report.endDate)) {
    throw new Error('Invalid sales report')
  }
  for (const list of [report.products, report.daily, report.categories]) {
    if (list && report.revenueCents != null &&
        list.reduce((sum, row) => sum + row.revenueCents, 0) !== report.revenueCents) {
      throw new Error('Sales breakdown disagrees with revenue')
    }
  }
  if (report.fulfilledOrders === 0 && report.revenueCents > 0) {
    throw new Error('Revenue requires a fulfilled order')
  }
  return report
}

export async function readReport(signal, snapshot) {
  const path = reportPath || snapshots[snapshot]
  if (typeof path !== 'string' || !path.startsWith('/') || new URL(path, location.origin).origin !== location.origin) {
    throw new Error('Invalid reporting path')
  }
  const response = await fetch(path, { signal, cache: 'no-store', redirect: 'error' })
  if (!response.ok) throw new Error('Sales report unavailable')
  return validateReport(await response.json())
}
