<template>
  <section class="panel catalogue" aria-labelledby="catalogue">
    <div class="section-head">
      <h2 id="catalogue">Catalogue</h2>
      <span>{{ products.length }} {{ products.length === 1 ? 'product' : 'products' }}</span>
    </div>
    <table v-if="products.length" aria-labelledby="catalogue">
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Product ID</th>
          <th scope="col">Category</th>
          <th scope="col" class="number">Price (CAD)</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in products" :key="item.id">
          <th scope="row">
            <router-link :to="'/product/' + item.id">
              <ProductImage :path="item.image" name="" />
              {{ item.name }}
            </router-link>
          </th>
          <td>#{{ item.id }}</td>
          <td>{{ category(item) }}</td>
          <td class="number">{{ money(Math.round(item.price * 100)) }}<span class="mobile"> CAD</span></td>
          <td><router-link :to="'/product/' + item.id + '/edit'" :aria-label="'Edit ' + item.name">Edit</router-link></td>
        </tr>
      </tbody>
    </table>
    <div v-else class="empty"><strong>No products yet</strong>Select Add product to create the first listing.</div>
  </section>
</template>

<script>
import ProductImage from './ProductImage.vue'
import { category } from '../products'
import { money } from '../orders'

export default {
  components: { ProductImage },
  props: { products: Array },
  methods: { category, money }
}
</script>
