<template>
  <div class="details">
    <router-link ref="back" :to="{ path: '/orders', query: $route.query }">← Back to orders</router-link>
    <p role="status" class="feedback">{{ message }}</p>
    <div v-if="error" class="problem" role="alert">
      {{ error }}
      <button ref="check" class="secondary" @click="load" :disabled="busy">Check order again</button>
    </div>
    <section v-if="order" class="panel" aria-labelledby="order-title">
      <div class="section-head">
        <h2 id="order-title">Order #{{ order.orderId }}</h2>
        <StatusBadge :status="order.status" />
      </div>
      <p class="customer">Customer ID {{ order.customerId || 'unavailable' }}</p>
      <table aria-label="Ordered products and prices in CAD">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col" class="number">Quantity</th>
            <th scope="col" class="number">Unit price</th>
            <th scope="col" class="number">Line total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in order.items" :key="index">
            <th scope="row">
              {{ productName(item.productId) }}
              <router-link :to="'/product/' + item.productId">Product #{{ item.productId }}</router-link>
            </th>
            <td class="number"><span class="mobile">Qty </span>{{ item.quantity }}</td>
            <td class="number">{{ money(Math.round(item.price * 100)) }}<span class="mobile"> each</span></td>
            <td class="number"><span class="mobile">Total </span>{{ money(lineTotal(item)) }}</td>
          </tr>
        </tbody>
      </table>
      <div class="subtotal">Subtotal (CAD) <strong>{{ subtotal }}</strong></div>
      <div class="fulfillment" v-if="order.status !== 2">
        <button ref="action" :disabled="busy || !!error" @click="$refs.confirm.showModal()">Fulfill order</button>
      </div>
    </section>
    <dialog ref="confirm" aria-labelledby="question" aria-describedby="effect">
      <template v-if="order">
        <h2 id="question">Fulfill order #{{ order.orderId }}?</h2>
        <p id="effect">Confirm that all items are ready. This will mark the order complete and remove it from the queue.</p>
        <div class="choices">
          <button class="secondary" autofocus @click="$refs.confirm.close()">Cancel</button>
          <button :disabled="busy" @click="submit">Confirm fulfillment</button>
        </div>
      </template>
    </dialog>
  </div>
</template>

<script>
import StatusBadge from './StatusBadge.vue'
import { getOrder, fulfill, lineTotal, money, summarize } from '../orders'

export default {
  components: { StatusBadge },
  props: ['orders', 'products'],
  emits: ['fulfilled'],
  data() {
    return { order: null, busy: false, message: '', error: '' }
  },
  computed: {
    subtotal() { return money(summarize(this.order).cents) }
  },
  mounted() {
    this.order = this.orders.find(order => order.orderId === this.$route.params.id)
    if (!this.order) this.load()
  },
  beforeRouteLeave() {
    if (this.busy && this.order) return false
  },
  methods: {
    restoreFocus() {
      this.$nextTick(() => {
        const target = this.$refs.check || this.$refs.action || this.$refs.back.$el
        target.focus()
      })
    },
    money,
    lineTotal,
    productName(id) {
      return this.products.find(product => product.id === id)?.name || 'Name unavailable'
    },
    async load() {
      const retry = !!this.error
      if (this.busy) return
      this.busy = true
      this.error = ''
      this.message = 'Checking order status…'
      try {
        this.order = await getOrder(this.$route.params.id)
        if (this.order.status === 2) {
          this.$emit('fulfilled', this.order.orderId)
          this.message = 'This order is complete.'
        } else {
          this.message = ''
        }
      } catch {
        this.message = ''
        this.error = 'We couldn’t verify this order. Check the ID and try again.'
      } finally {
        this.busy = false
        if (retry) this.restoreFocus()
      }
    },
    async submit() {
      if (this.busy || this.error || this.order.status === 2) return
      this.$refs.confirm.close()
      this.busy = true
      this.message = 'Confirming fulfillment…'
      try {
        this.order = await fulfill(this.order)
        this.$emit('fulfilled', this.order.orderId)
        this.message = 'Order #' + this.order.orderId + ' fulfilled.'
      } catch {
        this.message = ''
        this.error = 'We couldn’t confirm fulfillment. Check the order status before trying again.'
      } finally {
        this.busy = false
        this.restoreFocus()
      }
    }
  }
}
</script>
