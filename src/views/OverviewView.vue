<template>
  <div class="overview">
    <p class="sync" role="status">
      <template v-if="queueState === 'loading'">Loading pending orders…</template>
      <template v-else-if="ready">Updated at {{ updatedAt }} · {{ pending.length }} pending</template>
      <template v-else>We couldn’t load the queue. Select Refresh to try again.</template>
    </p>

    <dl class="summary panel">
      <div><dt>Pending orders</dt><dd>{{ ready ? pending.length : '—' }}</dd></div>
      <div><dt>Items to pick</dt><dd>{{ ready ? totals.units : '—' }}</dd></div>
      <div><dt>Pending value (CAD)</dt><dd>{{ ready ? money(totals.cents) : '—' }}</dd></div>
    </dl>

    <section class="panel" aria-labelledby="queue">
      <div class="section-head">
        <h2 id="queue">Pending orders</h2>
        <router-link to="/orders">View all orders <span aria-hidden="true">→</span></router-link>
      </div>
      <OrderTable v-if="ready && pending.length" :rows="pending.slice(0, 5)" />
      <div v-else class="empty">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 13 7 4h10l4 9v7H3zM3 13h5l2 3h4l2-3h5"/></svg>
        <strong v-if="ready">No pending orders</strong>
        <strong v-else>{{ queueState === 'error' ? 'Queue unavailable' : 'Checking the queue…' }}</strong>
        <span v-if="ready">Select Refresh to check for new orders.</span>
      </div>
    </section>

    <section class="report">
      <h2>Fulfilled sales by category</h2>
      <p><router-link to="/analytics">View sales reports →</router-link></p>
    </section>
  </div>
</template>

<script>
import OrderTable from '../components/OrderTable.vue'
import { money, summarize } from '../orders'

export default {
  components: { OrderTable },
  props: ['orders', 'queueState', 'updatedAt'],
  emits: ['fetchOrders'],
  mounted() {
    this.$emit('fetchOrders')
  },
  computed: {
    ready() {
      return this.queueState === 'ready'
    },
    pending() {
      return this.orders.map(summarize)
    },
    totals() {
      return this.pending.reduce((sum, order) => ({
        cents: sum.cents + order.cents,
        units: sum.units + order.units
      }), { cents: 0, units: 0 })
    }
  },
  methods: { money }
}
</script>
