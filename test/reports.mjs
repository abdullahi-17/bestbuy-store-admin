import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { validateReport, snapshots } from '../src/analytics.js'

const read = path => JSON.parse(readFileSync('public' + path))
test('sample week reconciles each breakdown', () => {
  const report = validateReport(read(snapshots.week))
  assert.equal(report.revenueCents, 888984)
  assert.equal(report.fulfilledOrders, 7)
  assert.equal(report.daily.length, 7)
  assert.equal(report.products.reduce((sum, row) => sum + row.units, 0), 16)
  for (const key of ['daily', 'categories', 'products']) {
    const invalid = structuredClone(report)
    invalid[key][0].revenueCents++
    assert.throws(() => validateReport(invalid))
  }
})

test('saved record has no category history', () => {
  const report = validateReport(read(snapshots.archive))
  assert.equal(report.revenueCents, 269997)
  assert.equal(report.fulfilledOrders, 1)
  assert.equal(report.categories, undefined)
  assert.throws(() => validateReport({ ...report, fulfilledOrders: 0 }))
})

test('zero sales and unavailable breakdowns stay distinct', () => {
  const report = { currency: 'CAD', startDate: '2026-12-01', endDate: '2026-12-01', fulfilledOrders: 0, revenueCents: 0, products: [] }
  assert.deepEqual(validateReport(report).products, [])
  assert.equal(validateReport(report).daily, undefined)
})
