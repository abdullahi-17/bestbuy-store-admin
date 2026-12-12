<template>
  <form class="product-page" @submit.prevent="save">
    <router-link :to="back">← {{ draft.id ? 'Back to product' : 'Back to products' }}</router-link>
    <div class="panel editor">
      <fieldset class="fields" :disabled="saving">
        <h2>{{ draft.id ? 'Product #' + draft.id : 'Product information' }}</h2>
        <label>Name
          <input v-model="draft.name" required pattern=".*\S.*" name="name">
        </label>
        <label>Price (CAD)
          <input v-model.number="draft.price" type="number" inputmode="decimal" min="0.01" step="0.01" required name="price">
        </label>
        <label v-if="capabilities.includes('description')">Keywords for AI (optional)
          <input v-model="keywords" placeholder="Separate keywords with commas">
        </label>
        <label>Description
          <textarea v-model="draft.description" rows="6" required :readonly="generating === 'description'"></textarea>
        </label>
        <button v-if="capabilities.includes('description')" type="button" class="secondary"
                :disabled="busy" @click="generate('description')">Generate description</button>
      </fieldset>
      <fieldset class="fields" :disabled="saving">
        <h2>Product photo</h2>
        <ProductImage :path="draft.image" :name="draft.name" />
        <label>Image URL or path (optional)
          <input v-model.trim="draft.image" name="image" aria-describedby="image-help" :readonly="generating === 'image'">
        </label>
        <p id="image-help" class="meta">Use an HTTPS image link or an existing path such as /products/ps5.jpg.</p>
        <button v-if="capabilities.includes('image')" type="button" class="secondary"
                :disabled="busy" @click="generate('image')">Generate image</button>
      </fieldset>
      <div class="save-row">
        <p v-if="error" ref="error" tabindex="-1" role="alert">{{ error }}</p>
        <span role="status">{{ generating ? 'Generating ' + generating + '…' : '' }}</span>
        <router-link :to="back">Cancel</router-link>
        <button type="submit" :disabled="busy">{{ saving ? 'Saving…' : 'Save product' }}</button>
      </div>
    </div>
  </form>
</template>

<script>
import ProductImage from './ProductImage.vue'
import { imageSource, request, saveProduct } from '../products'

export default {
  components: { ProductImage },
  props: { product: Object },
  emits: ['saved'],
  data() {
    const { id, name, price, description, image } = this.product ||
      { id: 0, name: '', price: '', description: '', image: '' }
    return {
      draft: { id, name, price, description, image },
      capabilities: [], keywords: '', generating: '', saving: false, error: ''
    }
  },
  computed: {
    back() { return this.draft.id ? '/product/' + this.draft.id : '/products' },
    busy() { return this.saving || !!this.generating }
  },
  watch: {
    error(message) {
      if (message) this.$nextTick(() => this.$refs.error?.focus())
    }
  },
  async mounted() {
    try {
      const health = await request('/ai/health', 'GET', undefined, 5000)
      if (health.status === 'ok' && Array.isArray(health.capabilities)) {
        this.capabilities = health.capabilities
      }
    } catch {
      // Manual editing works without the optional AI service.
      this.capabilities = []
    }
  },
  beforeRouteLeave() {
    if (this.saving) return false
  },
  methods: {
    async generate(field) {
      if (this.busy) return
      const name = this.draft.name.trim()
      const description = this.draft.description.trim()
      const tags = this.keywords.split(',').map(tag => tag.trim()).filter(Boolean)
      if (!name) return this.error = 'Enter a product name first.'
      if (field === 'description' && !tags.length) return this.error = 'Enter keywords to generate a description.'
      if (field === 'image' && !description) return this.error = 'Enter a description to generate an image.'
      this.generating = field
      this.error = ''
      try {
        const body = field === 'description' ? { name, tags } : { name, description }
        const result = await request('/ai/generate/' + field, 'POST', body, 180000)
        const value = result[field]
        if (typeof value !== 'string' || !value.trim() || (field === 'image' && !imageSource(value))) {
          throw new Error('Invalid response')
        }
        this.draft[field] = value
      } catch {
        this.error = 'Generation failed. Try again or enter the details manually.'
      } finally {
        this.generating = ''
      }
    },
    async save() {
      if (this.busy) return
      const name = this.draft.name.trim()
      const description = this.draft.description.trim()
      if (!name || !description) return this.error = 'Enter a name and description.'
      if (this.draft.image && !imageSource(this.draft.image)) {
        this.error = 'Use an HTTPS image link or a /products/ image path.'
        return
      }
      this.error = ''
      this.saving = true
      try {
        const saved = await saveProduct({ ...this.draft, name, description })
        this.saving = false
        this.$emit('saved', saved)
      } catch {
        this.error = 'We couldn’t confirm the save. Check the catalogue before trying again.'
        this.saving = false
      }
    }
  }
}
</script>
