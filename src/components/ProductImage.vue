<template>
  <div class="photo">
    <img v-if="source && !failed" :src="source" :alt="name" loading="lazy"
         referrerpolicy="no-referrer" @error="failed = true">
    <span v-else>No photo</span>
  </div>
</template>

<script>
import { imageSource } from '../products'

export default {
  props: { path: String, name: String },
  data: () => ({ failed: false }),
  computed: {
    source() { return imageSource(this.path) }
  },
  watch: {
    source() { this.failed = false }
  }
}
</script>
