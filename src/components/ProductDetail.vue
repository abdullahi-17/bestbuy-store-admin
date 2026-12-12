<template>
  <div class="product-page">
    <router-link to="/products">← Back to products</router-link>
    <article class="panel listing">
      <ProductImage :path="product.image" :name="product.name" />
      <div>
        <p class="meta">Product #{{ product.id }} · {{ category(product) }}</p>
        <h2>{{ product.name }}</h2>
        <strong>{{ money(Math.round(product.price * 100)) }} CAD</strong>
        <p class="description">{{ product.description }}</p>
        <router-link class="primary-link" :to="'/product/' + product.id + '/edit'">Edit product</router-link>
      </div>
    </article>
  </div>
</template>

<script>
import ProductImage from './ProductImage.vue'
import { category } from '../products'
import { money } from '../orders'

export default {
  components: { ProductImage },
  props: { product: Object },
  methods: { category, money }
}
</script>
