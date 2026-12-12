<template>
  <section class="panel" aria-labelledby="category-title">
    <div class="section-head"><h2 id="category-title">Revenue by category</h2></div>
    <p v-if="!rows?.length" class="report-note">
      {{ rows ? 'No category sales in this period.' : 'Category totals unavailable.' }}
    </p>
    <table v-else aria-labelledby="category-title">
      <thead><tr><th scope="col">Category</th><th scope="col" class="number">Revenue (CAD)</th></tr></thead>
      <tbody>
        <tr v-for="row in ranked" :key="row.category">
          <th scope="row">
            {{ row.category }}
            <span aria-hidden="true" class="bar-track">
              <span :style="{ width: (row.revenueCents / maximum * 100) + '%' }"></span>
            </span>
          </th>
          <td class="number">{{ money(row.revenueCents) }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script>
import { money } from '../orders'

export default {
  props: { rows: Array },
  computed: {
    ranked() { return [...this.rows].sort((a, b) => b.revenueCents - a.revenueCents) },
    maximum() { return this.ranked[0].revenueCents || 1 }
  },
  methods: { money }
}
</script>

<style scoped>
tbody th { width: 72%; }
.bar-track, .bar-track span { display: block; height: 10px; }
.bar-track { background: #edf2fa; margin-top: 6px; }
.bar-track span { background: var(--blue); }
</style>
