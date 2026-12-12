const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })

export function money(cents) {
  return currency.format(cents / 100)
}

// Add whole cents so rounding doesn't accumulate across the queue.
export function lineTotal(item) {
  return Math.round(item.price * 100) * item.quantity
}

export function summarize(order) {
  return {
    ...order,
    cents: order.items.reduce((sum, item) => sum + lineTotal(item), 0),
    units: order.items.reduce((sum, item) => sum + item.quantity, 0)
  }
}

export function validOrder(order) {
  return typeof order?.orderId === 'string' && /^\d+$/.test(order.orderId) &&
    [0, 1, 2].includes(order.status) && Array.isArray(order.items) &&
    order.items.length > 0 && order.items.every(item =>
      Number.isInteger(item.productId) && Number.isFinite(item.price) && item.price >= 0 &&
      Number.isInteger(item.quantity) && item.quantity > 0)
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch('/makeline/order' + path, {
      ...options, signal: controller.signal, cache: 'no-store'
    })
    if (!response.ok) throw new Error('Order request failed')
    if (options.method !== 'PUT') return await response.json()
  } finally {
    clearTimeout(timeout)
  }
}

export async function fetchQueue() {
  // Go can return null for an empty slice.
  const orders = (await request('/fetch')) ?? []
  if (!Array.isArray(orders) || !orders.every(validOrder)) throw new Error('Invalid queue')
  return orders.filter(order => order.status === 0)
}

export async function getOrder(id) {
  if (!/^\d+$/.test(id)) throw new Error('Invalid order ID')
  const order = await request('/' + id)
  if (!validOrder(order) || order.orderId !== id) throw new Error('Order unavailable')
  return order
}

export async function fulfill(order) {
  await request('', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...order, status: 2 })
  })
  // The update response doesn't say how many records changed.
  const saved = await getOrder(order.orderId)
  if (saved.status !== 2) throw new Error('Completion unconfirmed')
  return saved
}
