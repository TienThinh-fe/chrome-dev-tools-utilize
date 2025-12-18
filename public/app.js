// ============================================
// DevTools Demo Shop - JavaScript
// For QA Training: Chrome DevTools
// ============================================

// Session ID for cart (simulating user session)
const SESSION_ID = 'demo-session-' + Date.now()

// Store session ID in localStorage so we can inspect it in DevTools
localStorage.setItem('sessionId', SESSION_ID)
localStorage.setItem('appName', 'DevTools Demo Shop')
localStorage.setItem('appVersion', '1.0.0')

// API Base URL
const API_BASE = '/api'

// Product emoji icons (for visual representation)
const productIcons = {
  Electronics: '🎧',
  Accessories: '⌨️',
  'Home Office': '💡',
  default: '📦',
}

// ============================================
// STATE MANAGEMENT
// ============================================
let products = []
let cart = { items: [], total: 0 }
let currentFilter = 'all'

// ============================================
// DOM ELEMENTS
// ============================================
const productsContainer = document.getElementById('products-container')
const cartItemsContainer = document.getElementById('cart-items')
const cartCount = document.getElementById('cart-count')
const cartSubtotal = document.getElementById('cart-subtotal')
const cartTotal = document.getElementById('cart-total')
const checkoutBtn = document.getElementById('checkout-btn')
const emptyCart = document.getElementById('empty-cart')
const cartSummary = document.getElementById('cart-summary')
const checkoutModal = document.getElementById('checkout-modal')
const confirmationModal = document.getElementById('confirmation-modal')
const checkoutForm = document.getElementById('checkout-form')
const ordersContainer = document.getElementById('orders-container')

// ============================================
// NAVIGATION
// ============================================
document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault()
    const page = e.target.dataset.page
    showPage(page)
  })
})

function showPage(pageName) {
  // Update nav
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.remove('active')
    if (link.dataset.page === pageName) {
      link.classList.add('active')
    }
  })

  // Update pages
  document.querySelectorAll('.page').forEach((page) => {
    page.classList.remove('active')
  })
  document.getElementById(`${pageName}-page`).classList.add('active')

  // Load data for specific pages
  if (pageName === 'cart') {
    loadCart()
  } else if (pageName === 'orders') {
    loadOrders()
  }
}

// ============================================
// PRODUCTS
// ============================================
async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE}/products`)
    // ============================================
    // 🔍 NETWORK TAB DEMO: Check this request in Network tab
    // You can see: Status, Headers, Response
    // ============================================

    if (!response.ok) {
      throw new Error('Failed to load products')
    }

    products = await response.json()
    renderProducts(products)

    // Save to localStorage for Application tab demo
    localStorage.setItem('productsLoaded', new Date().toISOString())
    localStorage.setItem('productCount', products.length)
  } catch (error) {
    console.error('Error loading products:', error)
    productsContainer.innerHTML =
      '<p class="loading">Failed to load products. Please try again.</p>'
  }
}

function renderProducts(productsToShow) {
  if (productsToShow.length === 0) {
    productsContainer.innerHTML = '<p class="loading">No products found.</p>'
    return
  }

  productsContainer.innerHTML = productsToShow
    .map(
      (product) => `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-image">
        ${productIcons[product.category] || productIcons.default}
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="btn btn-primary add-to-cart-btn" data-product-id="${
            product.id
          }">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `,
    )
    .join('')

  // Add click listeners to Add to Cart buttons
  document.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(e.target.dataset.productId)
      addToCart(productId)
    })
  })
}

// Category Filter
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const category = e.target.dataset.category
    currentFilter = category

    // Update active state
    document
      .querySelectorAll('.filter-btn')
      .forEach((b) => b.classList.remove('active'))
    e.target.classList.add('active')

    // Filter products
    if (category === 'all') {
      renderProducts(products)
    } else {
      const filtered = products.filter((p) => p.category === category)
      renderProducts(filtered)
    }
  })
})

// ============================================
// CART OPERATIONS
// ============================================
async function loadCart() {
  try {
    const response = await fetch(`${API_BASE}/cart/${SESSION_ID}`)
    cart = await response.json()
    renderCart()
    updateCartBadge()
  } catch (error) {
    console.error('Error loading cart:', error)
  }
}

async function addToCart(productId) {
  try {
    // ============================================
    // 🔍 NETWORK TAB DEMO: POST request with body
    // Check Payload tab to see the request body
    // ============================================
    const response = await fetch(`${API_BASE}/cart/${SESSION_ID}/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productId, quantity: 1 }),
    })

    if (!response.ok) {
      throw new Error('Failed to add to cart')
    }

    const result = await response.json()
    cart = result.cart

    // Update localStorage with cart data (for Application tab demo)
    localStorage.setItem('cart', JSON.stringify(cart))
    localStorage.setItem('cartUpdated', new Date().toISOString())

    updateCartBadge()
    showToast('Item added to cart!')
  } catch (error) {
    console.error('Error adding to cart:', error)
    showToast('Failed to add item to cart', 'error')
  }
}

async function updateCartQuantity(productId, quantity) {
  try {
    const response = await fetch(`${API_BASE}/cart/${SESSION_ID}/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productId, quantity }),
    })

    if (!response.ok) {
      throw new Error('Failed to update cart')
    }

    const result = await response.json()
    cart = result.cart

    // Update localStorage
    localStorage.setItem('cart', JSON.stringify(cart))

    renderCart()
    updateCartBadge()
  } catch (error) {
    console.error('Error updating cart:', error)
    showToast('Failed to update cart', 'error')
  }
}

async function removeFromCart(productId) {
  try {
    const response = await fetch(
      `${API_BASE}/cart/${SESSION_ID}/remove/${productId}`,
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      throw new Error('Failed to remove from cart')
    }

    const result = await response.json()
    cart = result.cart

    // Update localStorage
    localStorage.setItem('cart', JSON.stringify(cart))

    renderCart()
    updateCartBadge()
    showToast('Item removed from cart')
  } catch (error) {
    console.error('Error removing from cart:', error)
    showToast('Failed to remove item', 'error')
  }
}

function renderCart() {
  if (cart.items.length === 0) {
    cartItemsContainer.innerHTML = ''
    cartSummary.style.display = 'none'
    emptyCart.style.display = 'block'
    checkoutBtn.disabled = true
    return
  }

  emptyCart.style.display = 'none'
  cartSummary.style.display = 'block'
  checkoutBtn.disabled = false

  cartItemsContainer.innerHTML = cart.items
    .map(
      (item) => `
    <div class="cart-item" data-product-id="${item.productId}">
      <div class="cart-item-image">
        ${
          productIcons[getProductCategory(item.productId)] ||
          productIcons.default
        }
      </div>
      <div class="cart-item-info">
        <h4 class="cart-item-name">${item.name}</h4>
        <p class="cart-item-price">$${item.price.toFixed(2)} each</p>
      </div>
      <div class="quantity-controls">
        <button class="quantity-btn decrease-qty" data-product-id="${
          item.productId
        }">−</button>
        <span class="quantity-value">${item.quantity}</span>
        <button class="quantity-btn increase-qty" data-product-id="${
          item.productId
        }">+</button>
      </div>
      <span class="cart-item-total">$${(item.price * item.quantity).toFixed(
        2,
      )}</span>
      <button class="remove-btn" data-product-id="${
        item.productId
      }" title="Remove item">🗑️</button>
    </div>
  `,
    )
    .join('')

  // Update totals
  cartSubtotal.textContent = `$${cart.total.toFixed(2)}`
  cartTotal.textContent = `$${cart.total.toFixed(2)}`
  document.getElementById(
    'checkout-total-amount',
  ).textContent = `$${cart.total.toFixed(2)}`

  // Add event listeners
  document.querySelectorAll('.increase-qty').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(e.target.dataset.productId)
      const item = cart.items.find((i) => i.productId === productId)
      if (item) {
        updateCartQuantity(productId, item.quantity + 1)
      }
    })
  })

  document.querySelectorAll('.decrease-qty').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(e.target.dataset.productId)
      const item = cart.items.find((i) => i.productId === productId)
      if (item && item.quantity > 1) {
        updateCartQuantity(productId, item.quantity - 1)
      } else if (item && item.quantity === 1) {
        removeFromCart(productId)
      }
    })
  })

  document.querySelectorAll('.remove-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const productId = parseInt(e.target.dataset.productId)
      removeFromCart(productId)
    })
  })
}

function getProductCategory(productId) {
  const product = products.find((p) => p.id === productId)
  return product ? product.category : 'default'
}

function updateCartBadge() {
  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0)
  cartCount.textContent = totalItems

  // Update localStorage
  localStorage.setItem('cartItemCount', totalItems)
}

// ============================================
// CHECKOUT
// ============================================
checkoutBtn.addEventListener('click', () => {
  checkoutModal.classList.add('active')
})

function closeModal() {
  checkoutModal.classList.remove('active')
}

checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault()

  const customerName = document.getElementById('customer-name').value
  const customerEmail = document.getElementById('customer-email').value
  const customerAddress = document.getElementById('customer-address').value

  try {
    // ============================================
    // 🔍 NETWORK TAB DEMO: Order creation
    // Check the response - notice the total might be wrong!
    // This is the BUG for demo (truncated decimal)
    // ============================================
    const response = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: SESSION_ID,
        customerName,
        customerEmail,
        customerAddress,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to create order')
    }

    const result = await response.json()

    // Close checkout modal
    closeModal()

    // Show confirmation
    document.getElementById('order-id').textContent = `#${result.orderId}`
    // ============================================
    // 🐛 BUG VISIBLE HERE: The total shown might be
    // different from what customer expected!
    // ============================================
    document.getElementById(
      'order-total',
    ).textContent = `$${result.total.toFixed(2)}`
    confirmationModal.classList.add('active')

    // Reset form
    checkoutForm.reset()

    // Clear cart
    cart = { items: [], total: 0 }
    localStorage.removeItem('cart')
    updateCartBadge()
  } catch (error) {
    console.error('Error creating order:', error)
    showToast(error.message || 'Failed to create order', 'error')
  }
})

function closeConfirmation() {
  confirmationModal.classList.remove('active')
  showPage('products')
}

// ============================================
// ORDERS
// ============================================
async function loadOrders() {
  try {
    const response = await fetch(`${API_BASE}/orders`)
    const orders = await response.json()
    renderOrders(orders)
  } catch (error) {
    console.error('Error loading orders:', error)
    ordersContainer.innerHTML = '<p class="loading">Failed to load orders.</p>'
  }
}

function renderOrders(orders) {
  if (orders.length === 0) {
    ordersContainer.innerHTML =
      '<p class="loading">No orders yet. Start shopping!</p>'
    return
  }

  ordersContainer.innerHTML = orders
    .map(
      (order) => `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">Order #${order.id}</span>
        <span class="order-status ${order.status}">${order.status}</span>
      </div>
      <div class="order-details">
        <div class="order-detail-item">
          <span>Customer</span>
          <strong>${order.customer_name}</strong>
        </div>
        <div class="order-detail-item">
          <span>Total</span>
          <strong>$${order.total.toFixed(2)}</strong>
        </div>
        <div class="order-detail-item">
          <span>Date</span>
          <strong>${new Date(order.created_at).toLocaleDateString()}</strong>
        </div>
      </div>
    </div>
  `,
    )
    .join('')
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'success') {
  // Remove existing toast
  const existingToast = document.querySelector('.toast')
  if (existingToast) {
    existingToast.remove()
  }

  const toast = document.createElement('div')
  toast.className = `toast ${type}`
  toast.textContent = message
  document.body.appendChild(toast)

  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10)

  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show')
    setTimeout(() => toast.remove(), 300)
  }, 3000)
}

// ============================================
// INITIALIZE APP
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 DevTools Demo Shop initialized')
  console.log('📦 Session ID:', SESSION_ID)
  console.log('💡 Open DevTools (F12) to start exploring!')

  loadProducts()
  loadCart()
})

// Close modals on outside click
window.addEventListener('click', (e) => {
  if (e.target === checkoutModal) {
    closeModal()
  }
  if (e.target === confirmationModal) {
    closeConfirmation()
  }
})

// Make showPage globally available for inline onclick handlers
window.showPage = showPage
window.closeModal = closeModal
window.closeConfirmation = closeConfirmation
