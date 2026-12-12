const categories = ['Computers', 'Gaming', 'Audio', 'Televisions']

export function category(product) {
  // Match the storefront's groups of three until Rust supplies categories.
  return product.category || categories[Math.floor((product.id - 1) / 3)] || 'Other'
}

export function imageSource(path) {
  // /products is an API route in the admin container.
  if (/^\/products\/[\w-]+\.(jpg|jpeg|png|webp)$/i.test(path)) {
    return path.replace('/products/', '/catalogue/')
  }
  if (/^https:\/\//i.test(path) || /^data:image\/(png|jpeg|webp);base64,/i.test(path)) return path
  return ''
}

export async function request(path, method = 'GET', body, timeout = 20000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(path, {
      method, signal: controller.signal, cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    if (!response.ok) throw new Error('Request failed')
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

function valid(product) {
  return Number.isInteger(product?.id) && product.id > 0 && typeof product.name === 'string' &&
    Number.isFinite(product.price) && typeof product.description === 'string' &&
    typeof product.image === 'string'
}

export async function readProducts() {
  const products = await request('/products/')
  if (!Array.isArray(products) || !products.every(valid)) throw new Error('Invalid catalogue')
  return products
}

export async function readProduct(id) {
  if (!/^\d+$/.test(id)) throw new Error('Invalid ID')
  const product = await request('/product/' + id)
  if (!valid(product) || product.id !== Number(id)) throw new Error('Invalid product')
  return product
}

export async function saveProduct(product) {
  const saved = await request('/product/', product.id ? 'PUT' : 'POST', product)
  if (!valid(saved) || (product.id && saved.id !== product.id)) throw new Error('Save unconfirmed')
  return saved
}
