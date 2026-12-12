<template>
  <div class="analytics">
    <div class="period">
      <p v-if="report">
        {{ report.startDate }} to {{ report.endDate }}
        <span v-if="report.updatedAt"> · Updated <time :datetime="report.updatedAt">{{ updated }}</time></span>
      </p>
      <p v-else>Fulfilled orders · CAD</p>
      <router-link to="/">View pending orders on Overview</router-link>
    </div>
    <p v-if="state === 'loading'" role="status">Loading sales report…</p>
    <div v-else-if="state === 'error'" role="alert" class="problem">
      We couldn’t load the sales report.
      <button class="secondary" @click="load">Try again</button>
    </div>
    <template v-else>
      <p v-if="!report" class="offline" role="status">
        <strong>Sales reporting isn’t connected yet.</strong>
        This report needs data from completed orders.
      </p>
      <dl class="summary panel">
        <div v-for="metric in metrics" :key="metric.label">
          <dt>{{ metric.label }}</dt>
          <dd :class="{ muted: metric.value == null }">{{ metric.value ?? 'Unavailable' }}</dd>
        </div>
      </dl>
      <div class="charts">
        <CategoryRevenue :rows="report?.categories" />
        <RevenueTrend :rows="report?.daily" />
      </div>
      <section class="panel" aria-labelledby="products-title">
        <div class="section-head"><h2 id="products-title">Best-selling products</h2></div>
        <p v-if="!report?.products?.length" class="report-note">
          {{ report?.products ? 'No products sold in this period.' : 'Sales by product unavailable.' }}
        </p>
        <table v-else aria-labelledby="products-title">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col" class="number">Units sold</th>
              <th scope="col" class="number">Revenue (CAD)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rankedProducts" :key="row.productId">
              <th scope="row">{{ row.name }} <span class="meta">#{{ row.productId }}</span></th>
              <td class="number">{{ row.units }}</td>
              <td class="number">{{ money(row.revenueCents) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>

<script>
import CategoryRevenue from '../components/CategoryRevenue.vue'
import RevenueTrend from '../components/RevenueTrend.vue'
import { reportPath, readReport } from '../analytics'
import { money } from '../orders'

export default {
  components: { CategoryRevenue, RevenueTrend },
  data() {
    return { report: null, state: 'offline', controller: null }
  },
  computed: {
    updated() {
      return new Date(this.report.updatedAt).toLocaleString('en-CA', {
        dateStyle: 'medium', timeStyle: 'long'
      })
    },
    metrics() {
      const { revenueCents, fulfilledOrders } = this.report || {}
      const average = fulfilledOrders && revenueCents != null
        ? money(Math.round(revenueCents / fulfilledOrders)) : null
      return [
        { label: 'Fulfilled revenue (CAD)', value: revenueCents == null ? null : money(revenueCents) },
        { label: 'Fulfilled orders', value: fulfilledOrders },
        { label: 'Average order value (CAD)', value: average }
      ]
    },
    rankedProducts() {
      return [...this.report.products].sort((a, b) => b.units - a.units || b.revenueCents - a.revenueCents)
    }
  },
  mounted() {
    if (reportPath) this.load()
  },
  beforeUnmount() {
    this.controller?.abort()
  },
  methods: {
    money,
    async load() {
      this.state = 'loading'
      this.controller = new AbortController()
      const timeout = setTimeout(() => this.controller.abort(), 20000)
      try {
        this.report = await readReport(this.controller.signal)
        this.state = 'ready'
      } catch {
        this.state = 'error'
      } finally {
        clearTimeout(timeout)
      }
    }
  }
}
</script>

<style>
.analytics { max-width: 1240px; margin-inline: auto; overflow-wrap: anywhere; }
.period { display: flex; flex-wrap: wrap; gap: 8px 20px; justify-content: space-between; color: var(--muted); margin-bottom: 24px; }
.offline { padding: 16px 20px; margin-bottom: 20px; background: #e8f0ff; border-left: 4px solid var(--blue); }
.offline strong { display: block; color: var(--navy); margin-bottom: 2px; }
.analytics .muted { color: var(--muted); font-size: 16px; letter-spacing: normal; }
.charts { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 20px; margin-bottom: 20px; align-items: start; }
.report-note { padding: 0 24px 24px; color: var(--muted); }
.analytics table { overflow-wrap: normal; }
.analytics tbody th { overflow-wrap: anywhere; }
.analytics td.number { white-space: nowrap; }
@media (max-width: 1120px) {
  .charts { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 650px) {
  .analytics .summary { grid-template-columns: 1fr; padding: 0; }
  .analytics .summary div { padding: 14px 16px; }
  .analytics .summary div + div { border-top: 1px solid var(--line); border-left: 0; }
  .analytics .section-head, .report-note { padding-inline: 16px; }
  .analytics th, .analytics td { padding-inline: 8px; }
}
</style>
