<template>
  <aside @keydown.esc="closeMenu">
    <div class="brand">
      <img src="/tag.svg" width="34" height="34" alt="">
      <div>RetailOps<small>Best Buy</small></div>
      <button ref="toggle" class="toggle" aria-controls="navigation"
              :aria-expanded="open" @click="open = !open">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path :d="open ? 'M5 5L19 19M19 5L5 19' : 'M3 5H21M3 12H21M3 19H21'"/>
        </svg>
        Menu
      </button>
    </div>
    <nav id="navigation" aria-label="Main" :class="{ open }">
      <router-link v-for="link in links" :key="link.to" :to="link.to"
                   :class="{ selected: link.match.test($route.path) }"
                   @click="selectPage(link.to)">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path :d="link.icon"/></svg>
        {{ link.label }}
      </router-link>
    </nav>
  </aside>
</template>

<script>
export default {
  data() {
    return {
      open: false,
      links: [
        { label: 'Overview', to: '/', match: /^\/$/, icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
        { label: 'Orders', to: '/orders', match: /^\/order/, icon: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6M9 16h4' },
        { label: 'Products', to: '/products', match: /^\/product/, icon: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4.5l9 5' },
        { label: 'Analytics', to: '/analytics', match: /^\/analytics$/, icon: 'M3 3v18h18M8 16v-5M13 16V5M18 16V9' }
      ]
    }
  },
  methods: {
    selectPage(path) {
      if (this.open && this.$route.path === path) this.$refs.toggle.focus()
      this.open = false
    },
    closeMenu() {
      if (!this.open) return
      this.open = false
      this.$refs.toggle.focus()
    }
  }
}
</script>
