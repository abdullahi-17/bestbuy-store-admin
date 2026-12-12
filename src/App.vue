<template>
  <a class="skip" href="#main" @click.prevent="$refs.main.focus()">Skip to content</a>
  <TopNav />
  <main id="main" tabindex="-1" ref="main">
    <header class="page-head">
      <h1>{{ $route.name }}</h1>
      <button v-if="queuePage" @click="fetchOrders" :disabled="queueState === 'loading'">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10a8 8 0 1 0-1 6M20 4v6h-6"/></svg>
        Refresh
      </button>
      <router-link v-if="$route.name === 'Products'" class="primary-link" to="/product/add">Add product</router-link>
    </header>
    <p v-if="saved" role="status" class="feedback">Product saved.</p>
    <p v-if="catalogueState === 'loading'" role="status">Loading products…</p>
    <div v-else-if="catalogueState === 'error'" role="alert" class="problem">
      We couldn’t load the product information.
      <button class="secondary" @click="loadCatalogue">Try again</button>
      <router-link v-if="$route.params.id" to="/products">Back to products</router-link>
    </div>
    <router-view v-else
      v-bind="queuePage ? { queueState, updatedAt } : {}"
      :orders="orders"
      :products="products"
      @fetchOrders="fetchOrders"
      @fulfilled="removeOrder"
      :key="$route.path"
      :product="product"
      @saved="showSavedProduct"
    />
  </main>
</template>

<script>
import { fetchQueue } from './orders';
import TopNav from './components/TopNav.vue';

import { readProducts, readProduct } from './products';

export default {
  name: 'App',
  components: {
    TopNav
  },
  data() {
    return {
      fetching: false,
      orders: [],
      queueState: 'loading',
      updatedAt: '',
      products: [],
      product: null,
      saved: false,
      catalogueState: '',
      requestId: 0
    }
  },
  computed: {
    queuePage() {
      return ['Overview', 'Orders'].includes(this.$route.name);
    }
  },
  watch: {
    $route(route, previous) {
      document.title = route.name + ' | RetailOps';
      if (route.path === previous.path) return;
      if (previous.name) this.$nextTick(() => {
        this.$refs.main.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
      this.loadCatalogue();
    }
  },
  methods: {
    showSavedProduct(product) {
      this.product = product;
      this.saved = true;
      this.$router.push('/product/' + product.id);
    },
    async loadCatalogue() {
      const { name, params } = this.$route;
      const requestId = ++this.requestId;
      this.catalogueState = '';
      if (this.saved && name === 'Product details' && this.product.id === Number(params.id)) return;
      this.saved = false;
      this.product = null;
      const forOrder = name === 'Order details';
      if (!['Products', 'Product details', 'Edit product'].includes(name) && !forOrder) return;
      // Product names are optional when reviewing an order.
      if (!forOrder) this.catalogueState = 'loading';
      try {
        const single = name === 'Product details' || name === 'Edit product';
        const result = single ? await readProduct(params.id) : await readProducts();
        if (requestId !== this.requestId) return;
        if (single) this.product = result;
        else this.products = result;
        this.catalogueState = '';
      } catch {
        if (requestId !== this.requestId) return;
        if (forOrder) this.products = [];
        else this.catalogueState = 'error';
      }
    },
    async fetchOrders() {
      if (this.fetching) return;
      this.fetching = true;
      this.queueState = 'loading';
      try {
        this.orders = await fetchQueue();
        this.updatedAt = new Date().toLocaleTimeString('en-CA', {
          hour: 'numeric', minute: '2-digit'
        });
        this.queueState = 'ready';
      } catch {
        this.queueState = 'error';
      } finally {
        this.fetching = false;
      }
    },
    removeOrder(id) {
      this.orders = this.orders.filter(order => order.orderId !== id);
    }
  }
}
</script>
