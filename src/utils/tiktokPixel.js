// TikTok Pixel utility — mirrors the metaPixel.js pattern.
// Pixel ID is baked in as the default; VITE_TIKTOK_PIXEL_ID overrides it.

const DEFAULT_PIXEL_ID = 'DC8KL0BC77UFB3T6DOFG'
const ENV_PIXEL_ID = String(import.meta.env.VITE_TIKTOK_PIXEL_ID || '').trim()
const PIXEL_ID = ENV_PIXEL_ID.length >= 10 ? ENV_PIXEL_ID : DEFAULT_PIXEL_ID
const CURRENCY = 'PKR'

const INITIATE_CHECKOUT_KEY = 'dermyx_ttq_initiate_checkout'
const INITIATE_CHECKOUT_TTL = 30 * 60 * 1000

let initialized = false
let lastTrackedPath = ''
let lastInitiateCheckout = { signature: '', at: 0 }
const firedPurchases = new Set()

const currentPath = () => `${window.location.pathname}${window.location.search}`

const safeGet = (key) => {
  try { return sessionStorage.getItem(key) } catch { return null }
}
const safeSet = (key, value) => {
  try { sessionStorage.setItem(key, value) } catch { /* blocked in private mode */ }
}
const safeRemove = (key) => {
  try { sessionStorage.removeItem(key) } catch { /* ignore */ }
}

const installTtq = () => {
  if (typeof window.ttq !== 'undefined') return

  !(function (w, d, t) {
    w.TiktokAnalyticsObject = t
    var ttq = w[t] = w[t] || []
    ttq.methods = [
      'page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once',
      'ready', 'alias', 'group', 'enableCookie', 'disableCookie',
      'holdConsent', 'revokeConsent', 'grantConsent',
    ]
    ttq.setAndDefer = function (t, e) {
      t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) }
    }
    for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i])
    ttq.instance = function (t) {
      for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n])
      return e
    }
    ttq.load = function (e, n) {
      var r = 'https://analytics.tiktok.com/i18n/pixel/events.js'
      var o = n && n.partner
      ttq._i = ttq._i || {}
      ttq._i[e] = []
      ttq._i[e]._u = r
      ttq._t = ttq._t || {}
      ttq._t[e] = +new Date()
      ttq._o = ttq._o || {}
      ttq._o[e] = n || {}
      var s = document.createElement('script')
      s.type = 'text/javascript'
      s.async = true
      s.src = r + '?sdkid=' + e + '&lib=' + t
      var x = document.getElementsByTagName('script')[0]
      x.parentNode.insertBefore(s, x)
    }
  })(window, document, 'ttq')
}

export const initTikTokPixel = () => {
  if (initialized) return true
  if (typeof window === 'undefined') return false

  installTtq()
  window.ttq.load(PIXEL_ID)
  initialized = true
  lastTrackedPath = currentPath()
  window.ttq.page()
  return true
}

export const isTikTokPixelReady = () =>
  initialized && typeof window !== 'undefined' && typeof window.ttq !== 'undefined'

export const trackTikTokEvent = (event, params = {}) => {
  if (!event || !isTikTokPixelReady()) return false
  try {
    window.ttq.track(event, params)
    return true
  } catch {
    return false
  }
}

// Called by TikTokPixelTracker on every route change.
export const trackTikTokPageView = () => {
  if (!isTikTokPixelReady()) return false
  const path = currentPath()
  if (path === lastTrackedPath) return false
  window.ttq.page()
  lastTrackedPath = path
  return true
}

// Product detail page view.
export const trackTikTokViewContent = (product) => {
  if (!product?._id || !product?.name) return false
  return trackTikTokEvent('ViewContent', {
    content_id: String(product._id),
    content_type: 'product',
    content_name: product.name,
    value: +(Number(product.price) || 0).toFixed(2),
    currency: CURRENCY,
  })
}

// Add to cart event.
export const trackTikTokAddToCart = (product, quantity = 1, value) => {
  if (!product?._id) return false
  const qty = Math.max(1, Number(quantity) || 1)
  const lineValue = Number(value ?? product.price) || 0
  return trackTikTokEvent('AddToCart', {
    content_id: String(product._id),
    content_type: 'product',
    content_name: product.name || undefined,
    value: +lineValue.toFixed(2),
    currency: CURRENCY,
    quantity: qty,
  })
}

// InitiateCheckout — fires once per unique cart signature within the TTL window.
export const trackTikTokInitiateCheckoutOnce = (signature, { contentIds = [], value = 0, numItems = 0 } = {}) => {
  if (!signature || contentIds.length === 0) return false

  const stored = safeGet(INITIATE_CHECKOUT_KEY)
  if (stored) {
    try {
      const prev = JSON.parse(stored)
      if (prev?.signature === signature && Date.now() - Number(prev?.at || 0) < INITIATE_CHECKOUT_TTL) return false
    } catch { /* unreadable — fall through */ }
  }
  if (lastInitiateCheckout.signature === signature && Date.now() - lastInitiateCheckout.at < INITIATE_CHECKOUT_TTL) {
    return false
  }

  const tracked = trackTikTokEvent('InitiateCheckout', {
    content_ids: contentIds.map(String),
    content_type: 'product',
    value: +(Number(value) || 0).toFixed(2),
    currency: CURRENCY,
    num_items: Math.max(1, Number(numItems) || contentIds.length),
  })

  if (tracked) {
    lastInitiateCheckout = { signature, at: Date.now() }
    safeSet(INITIATE_CHECKOUT_KEY, JSON.stringify(lastInitiateCheckout))
  }
  return tracked
}

// CompletePayment — fires once per order ID.
export const trackTikTokPurchaseOnce = (orderId, { value = 0, contentIds = [], numItems = 0 } = {}) => {
  if (!orderId) return false

  const key = `dermyx_ttq_purchase_${orderId}`
  if (firedPurchases.has(String(orderId)) || safeGet(key)) return false

  const tracked = trackTikTokEvent('CompletePayment', {
    content_ids: contentIds.map(String),
    content_type: 'product',
    value: +(Number(value) || 0).toFixed(2),
    currency: CURRENCY,
    num_items: Math.max(1, Number(numItems) || contentIds.length),
  })

  if (tracked) {
    firedPurchases.add(String(orderId))
    safeSet(key, '1')
    lastInitiateCheckout = { signature: '', at: 0 }
    safeRemove(INITIATE_CHECKOUT_KEY)
  }
  return tracked
}
