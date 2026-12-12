<template>
  <div class="overview">
    <p class="sync" role="status">
      <template v-if="queueState === 'loading'">Loading pending orders…</template>
      <template v-else-if="queueState === 'error'">We couldn’t load the queue. Select Refresh to try again.</template>
      <template v-else>Updated at {{ updatedAt }} · Showing {{ rows.length }} of {{ orders.length }} pending {{ orders.length === 1 ? 'order' : 'orders' }}</template>
    </p>
    <section class="panel" aria-labelledby="queue">
      <div class="section-head">
        <h2 id="queue">Pending orders</h2>
      </div>
      <div class="filters">
        <label>Search by order ID
          <input type="search" inputmode="numeric" :value="search" @input="filter('id', $event.target.value)">
        </label>
        <label>Items per order
          <select :value="size" @change="filter('size', $event.target.value)">
            <option value="">Any quantity</option>
            <option value="one">1 item</option>
            <option value="multiple">2 or more items</option>
          </select>
        </label>
        <button class="secondary" :disabled="!search && !size" @click="$router.replace('/orders')">Clear filters</button>
      </div>
      <OrderTable v-if="queueState === 'ready' && rows.length" :rows="rows" actions />
      <div v-else class="empty">
        <strong v-if="queueState === 'loading'">Checking the queue…</strong>
        <strong v-else-if="queueState === 'error'">Queue unavailable</strong>
        <template v-else-if="!orders.length">
          <strong>No pending orders</strong>Select Refresh to check for new orders.
        </template>
        <template v-else>
          <strong>No matching orders</strong>Check the order ID or clear the filters.
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import OrderTable from './OrderTable.vue'
import { summarize } from '../orders'

export default {
  components: { OrderTable },
  props: ['orders', 'queueState', 'updatedAt'],
  emits: ['fetchOrders'],
  mounted() {
    this.$emit('fetchOrders')
  },
  computed: {
    search() { return String(this.$route.query.id || '') },
    size() { return this.$route.query.size || '' },
    rows() {
      const id = this.search.trim().replace(/^#/, '')
      return this.orders.map(summarize).filter(order => {
        if (!order.orderId.includes(id)) return false
        if (this.size === 'one') return order.units === 1
        if (this.size === 'multiple') return order.units > 1
        return true
      })
    }
  },
  methods: {
    filter(key, value) {
      this.$router.replace({ query: { ...this.$route.query, [key]: value || undefined } })
    }
  }
}
</script>
