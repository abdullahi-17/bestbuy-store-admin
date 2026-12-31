const { defineConfig } = require('@vue/cli-service')
const fetch = require("node-fetch")
const bodyParser = require('body-parser')

const PRODUCT_SERVICE_URL = (process.env.VUE_APP_PRODUCT_SERVICE_URL || "http://172.19.0.2:3002/")
const MAKELINE_SERVICE_URL = (process.env.VUE_APP_MAKELINE_SERVICE_URL || "http://172.19.0.6:3001/")

module.exports = defineConfig({
  transpileDependencies: true,
  chainWebpack(config) {
    // Webpack's HTML plugin cannot require the ESM-only minifier.
    config.plugin('html').tap(options => {
      options[0].minify = false
      return options
    })
  },
  devServer: {
    port: 8081,
    host: '0.0.0.0',
    allowedHosts: 'all',
    client: false,
    webSocketServer: false,
    setupMiddlewares: (middlewares, devServer) => {
      
      if (!devServer) {
        throw new Error('webpack-dev-server is not defined');
      }

      devServer.app.use(bodyParser.json())
      
      // Health check
      devServer.app.get('/health', (_, res) => {
        const version = process.env.APP_VERSION || '0.1.0'
        res.send({ status: 'ok', version: version})
      })

      // Preserve makeline's status even when an update has no response body.
      async function forwardOrder(req, res) {
        const id = req.params.id
        if (id && !/^\d+$/.test(id)) return res.sendStatus(400)
        const path = id || (req.method === 'GET' ? 'fetch' : '')
        try {
          const response = await fetch(MAKELINE_SERVICE_URL + 'order' + (path ? '/' + path : ''), {
            method: req.method,
            headers: { 'Content-Type': 'application/json' },
            body: req.method === 'PUT' ? JSON.stringify(req.body) : undefined
          })
          const body = await response.text()
          res.status(response.status).type('json').send(body)
        } catch {
          res.sendStatus(502)
        }
      }

      devServer.app.get('/makeline/order/fetch', forwardOrder)
      devServer.app.get('/makeline/order/:id', forwardOrder)
      devServer.app.put('/makeline/order', forwardOrder)

      // Return Rust's status even when validation errors are plain text.
      async function forwardProduct(req, res) {
        const id = req.params.id
        if (id && !/^\d+$/.test(id)) return res.sendStatus(400)
        const path = req.path.startsWith('/ai/') ? req.path.slice(1) : id || ''
        try {
          const response = await fetch(PRODUCT_SERVICE_URL + path, {
            method: req.method,
            headers: { 'Content-Type': 'application/json' },
            body: req.method === 'GET' ? undefined : JSON.stringify(req.body)
          })
          const body = await response.text()
          res.status(response.status).type(response.ok ? 'json' : 'text').send(body)
        } catch {
          res.sendStatus(502)
        }
      }

      devServer.app.get('/products', forwardProduct)
      devServer.app.get('/product/:id', forwardProduct)
      devServer.app.post('/product', forwardProduct)
      devServer.app.put('/product', forwardProduct)
      devServer.app.get('/ai/health', forwardProduct)
      devServer.app.post('/ai/generate/description', forwardProduct)
      devServer.app.post('/ai/generate/image', forwardProduct)

      return middlewares;
    }

  }
})
