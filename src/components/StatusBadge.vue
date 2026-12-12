<template>
  <span class="badge" :class="label.toLowerCase()">{{ label }}</span>
</template>
<script>
export default {
  props: { status: Number },
  computed: {
    label() {
      return ['Pending', 'Processing', 'Complete'][this.status] || 'Unknown'
    }
  }
}
</script>
