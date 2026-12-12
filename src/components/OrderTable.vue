<template>
  <table aria-labelledby="queue">
    <thead>
      <tr>
        <th scope="col">Order ID</th><th scope="col">Customer ID</th>
        <th scope="col" class="number">Items</th><th scope="col" class="number">Value (CAD)</th>
        <th scope="col">Status</th><th v-if="actions" scope="col">Action</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="order in rows" :key="order.orderId">
        <th scope="row"><span v-if="actions">#{{ order.orderId }}</span><router-link v-else :to="orderLink(order)">#{{ order.orderId }}</router-link></th>
        <td><span class="mobile">Customer ID </span>{{ order.customerId || 'Unavailable' }}</td>
        <td class="number">{{ order.units }} <span class="mobile">{{ order.units === 1 ? 'item' : 'items' }}</span></td>
        <td class="number">{{ money(order.cents) }}<span class="mobile"> CAD</span></td>
        <td class="order-status"><StatusBadge :status="order.status"/></td>
        <td v-if="actions" class="review"><router-link :to="orderLink(order)" :aria-label="'Review order ' + order.orderId">Review</router-link></td>
      </tr>
    </tbody>
  </table>
</template>

<script>
import StatusBadge from './StatusBadge.vue'
import { money } from '../orders'

export default {
  components: { StatusBadge },
  props: { rows: Array, actions: Boolean },
  methods: {
    money,
    orderLink(order) {
      return { path: '/order/' + order.orderId, query: this.$route.query }
    }
  }
}
</script>
