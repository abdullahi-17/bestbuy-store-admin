<template>
  <section class="panel" aria-labelledby="trend-title">
    <div class="section-head"><h2 id="trend-title">Daily revenue</h2></div>
    <p v-if="!rows?.length" class="report-note">
      {{ rows ? 'No daily sales in this period.' : 'Daily totals unavailable.' }}
    </p>
    <template v-else>
      <figure v-if="days.length > 1 && continuous">
        <figcaption>{{ maximum ? 'Highest daily revenue: ' + money(maximum) + ' CAD' : 'All reported days had $0.00 CAD in revenue.' }}</figcaption>
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" role="img"
             aria-label="Daily revenue in CAD, starting at zero on the vertical axis. Exact amounts are in the daily totals table.">
          <path d="M0 0H400M0 60H400M0 120H400" stroke="#bac7dc" vector-effect="non-scaling-stroke"/>
          <polyline :points="points" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/>
        </svg>
        <div class="axis"><span>{{ days[0].date }}</span><span>{{ days[days.length - 1].date }}</span></div>
      </figure>
      <details :open="days.length === 1 || !continuous">
        <summary>Daily totals</summary>
        <table aria-label="Daily revenue">
          <thead><tr><th scope="col">Date</th><th scope="col" class="number">Revenue (CAD)</th></tr></thead>
          <tbody>
            <tr v-for="row in days" :key="row.date">
              <th scope="row">{{ row.date }}</th><td class="number">{{ money(row.revenueCents) }}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </template>
  </section>
</template>

<script>
import { money } from '../orders'

export default {
  props: { rows: Array },
  computed: {
    days() { return [...this.rows].sort((a, b) => a.date.localeCompare(b.date)) },
    // A line across a missing day would imply we know its revenue.
    continuous() {
      return this.days.every((row, i) => !i || Date.parse(row.date) - Date.parse(this.days[i-1].date) === 86400000)
    },
    maximum() { return this.days.reduce((max, row) => Math.max(max, row.revenueCents), 0) },
    points() {
      return this.days.map((row, i) => {
        const x = 400 * i / (this.days.length - 1)
        const y = 120 - 120 * row.revenueCents / (this.maximum || 1)
        return x + ',' + y
      }).join(' ')
    }
  },
  methods: { money }
}
</script>

<style scoped>
figure { margin: 0 20px 20px; }
svg { display: block; width: 100%; height: 150px; color: var(--blue); margin: 18px 0 8px; overflow: visible; }
.axis { display: flex; justify-content: space-between; color: var(--muted); font-size: 13px; }
summary { padding: 14px 20px; color: var(--blue); font-weight: 600; cursor: pointer; border-top: 1px solid var(--line); }
summary:focus-visible { outline-offset: -4px; }
</style>
