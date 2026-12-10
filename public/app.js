import { renderHeroDrinksSVG, renderFeaturedArtSVG, renderProductSVG } from '/illustrations.js';

const FREE_DELIVERY_THRESHOLD = 299;
const STORAGE_KEY_CART = 'chillbuzz_cart_v1';
const STORAGE_KEY_COUPON = 'chillbuzz_coupon_v1';

const state = {
  products: [],
  activeCategory: 'all',
  searchQuery: '',
  sortBy: 'featured',
  selectedVariants: {},
  cart: loadCart(),
  appliedCoupon: loadCoupon(),
  couponDiscount: 0
};

const els = {
  heroIllustrationMount: document.getElementById('heroIllustrationMount'),
  featuredArt1: document.getElementById('featuredArt1'),
  featuredArt2: document.getElementById('featuredArt2'),
  productGrid: document.getElementById('productGrid'),
  catalogResultCount: document.getElementById('catalogResultCount'),
  categoryPills: document.getElementById('categoryPills'),
  searchInput: document.getElementById('searchInput'),
  sortSelect: document.getElementById('sortSelect'),
  cartCountBadge: document.getElementById('cartCountBadge'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartFooter: document.getElementById('cartFooter'),
  cartDeliveryStatus: document.getElementById('cartDeliveryStatus'),
  deliveryProgressFill: document.getElementById('deliveryProgressFill'),
  couponInput: document.getElementById('couponInput'),
  couponMessage: document.getElementById('couponMessage'),
  billSubtotal: document.getElementById('billSubtotal'),
  billDiscountRow: document.getElementById('billDiscountRow'),
  billDiscount: document.getElementById('billDiscount'),
  billDelivery: document.getElementById('billDelivery'),
  billTotal: document.getElementById('billTotal'),
  quickViewModal: document.getElementById('quickViewModal'),
  quickViewContent: document.getElementById('quickViewContent'),
  checkoutModal: document.getElementById('checkoutModal'),
  checkoutFormView: document.getElementById('checkoutFormView'),
  orderSuccessView: document.getElementById('orderSuccessView'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutSummaryBox: document.getElementById('checkoutSummaryBox'),
  checkoutError: document.getElementById('checkoutError'),
  ordersModal: document.getElementById('ordersModal'),
  ordersListContainer: document.getElementById('ordersListContainer'),
  toast: document.getElementById('toast'),
  mobileNav: document.getElementById('mobileNav')
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CART);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(state.cart));
}

function loadCoupon() {
  return localStorage.getItem(STORAGE_KEY_COUPON) || '';
}

function saveCoupon(code) {
  if (code) {
    localStorage.setItem(STORAGE_KEY_COUPON, code);
  } else {
    localStorage.removeItem(STORAGE_KEY_COUPON);
  }
}

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('show');
  }, 2600);
}

function getStageBg(category) {
  const map = {
    cola: '#F7EFF9',
    citrus: '#F0FDF4',
    fruit: '#FFF4ED',
    'zero-sugar': '#ECFEFF',
    energy: '#FDF2F8',
    combos: '#FBF5FF'
  };
  return map[category] || '#F7EFF9';
}

function getBadgeClass(tone) {
  const map = {
    purple: 'badge-purple',
    orange: 'badge-orange',
    teal: 'badge-teal',
    pink: 'badge-pink',
    amber: 'badge-amber'
  };
  return map[tone] || 'badge-purple';
}

function getSelectedVariant(product) {
  const chosenId = state.selectedVariants[product.id];
  return product.variants.find((v) => v.id === chosenId) || product.variants[0];
}

function getCartItemQuantity(productId, variantId) {
  const item = state.cart.find((c) => c.productId === productId && c.variantId === variantId);
  return item ? item.quantity : 0;
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = state.products.filter((p) => {
    const catOk =
      state.activeCategory === 'all' ||
      p.category === state.activeCategory ||
      (state.activeCategory === 'zero-sugar' && p.sugarFree);

    const searchOk =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.flavorNotes.some((n) => n.toLowerCase().includes(q));

    return catOk && searchOk;
  });

  if (state.sortBy === 'price-asc') {
    list.sort((a, b) => a.variants[0].price - b.variants[0].price);
  } else if (state.sortBy === 'price-desc') {
    list.sort((a, b) => b.variants[0].price - a.variants[0].price);
  } else if (state.sortBy === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  }
  return list;
}

function renderCatalog() {
  const items = getFilteredProducts();
  els.catalogResultCount.textContent = `Showing ${items.length} of ${state.products.length} chilled beverages`;

  if (!items.length) {
    els.productGrid.innerHTML = `
      <div class="empty-catalog">
        <h3>No chilled drinks matched "${escapeHtml(state.searchQuery)}"</h3>
        <p style="margin:8px 0 14px;color:#655C6E;">Try clearing your search or switching back to All Drinks.</p>
        <button type="button" class="btn-purple-solid" id="resetCatalogBtn">Show All Cold Drinks</button>
      </div>
    `;
    const resetBtn = document.getElementById('resetCatalogBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.activeCategory = 'all';
        state.searchQuery = '';
        els.searchInput.value = '';
        syncCategoryPills();
        renderCatalog();
      });
    }
    return;
  }

  els.productGrid.innerHTML = items
    .map((product) => {
      const variant = getSelectedVariant(product);
      const qtyInCart = getCartItemQuantity(product.id, variant.id);
      const badgeClass = getBadgeClass(product.badgeTone);

      return `
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-stage" style="background:${getStageBg(product.category)}">
            <span class="stage-badge ${badgeClass}">${product.badge}</span>
            <span class="calorie-chip">${product.calories}</span>
            ${renderProductSVG(product, 114)}
          </div>
          <div class="product-body">
            <div class="product-meta-row">
              <span class="product-category-label">${product.categoryLabel}</span>
              <span class="rating-pill">★ ${product.rating} (${formatReviews(product.reviewsCount)})</span>
            </div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-tagline">${product.tagline}</p>

            <div class="variant-selector" role="group" aria-label="Pack size">
              ${product.variants
                .map(
                  (v) => `
                  <button
                    type="button"
                    class="variant-btn ${v.id === variant.id ? 'active' : ''}"
                    data-action="select-variant"
                    data-product-id="${product.id}"
                    data-variant-id="${v.id}">
                    ${v.label}
                  </button>
                `
                )
                .join('')}
            </div>

            <div class="product-price-cta">
              <div class="price-block">
                <span class="price-current">${formatINR(variant.price)}</span>
                <span class="price-mrp">${formatINR(variant.mrp)}</span>
              </div>
              <div class="card-cta-group">
                <button type="button" class="quick-view-btn" data-action="quick-view" data-product-id="${product.id}">
                  Details
                </button>
                ${
                  qtyInCart > 0
                    ? `
                    <div class="qty-stepper">
                      <button type="button" data-action="dec-cart" data-product-id="${product.id}" data-variant-id="${variant.id}" aria-label="Decrease quantity">−</button>
                      <span>${qtyInCart}</span>
                      <button type="button" data-action="inc-cart" data-product-id="${product.id}" data-variant-id="${variant.id}" aria-label="Increase quantity">+</button>
                    </div>
                  `
                    : `
                    <button type="button" class="add-cart-btn" data-action="add-cart" data-product-id="${product.id}" data-variant-id="${variant.id}">
                      + Add
                    </button>
                  `
                }
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function formatReviews(count) {
  return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function addToCart(productId, variantId, qty = 1) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];

  const existing = state.cart.find((c) => c.productId === product.id && c.variantId === variant.id);
  if (existing) {
    existing.quantity = Math.min(50, existing.quantity + qty);
  } else {
    state.cart.push({
      productId: product.id,
      variantId: variant.id,
      quantity: qty
    });
  }
  saveCart();
  updateCartUI();
  renderCatalog();
  showToast(`Added ${product.name} (${variant.label}) to cart`);
}

function changeCartQuantity(productId, variantId, delta) {
  const idx = state.cart.findIndex((c) => c.productId === productId && c.variantId === variantId);
  if (idx === -1) return;
  state.cart[idx].quantity += delta;
  if (state.cart[idx].quantity <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  updateCartUI();
  renderCatalog();
}

function removeFromCart(productId, variantId) {
  state.cart = state.cart.filter((c) => !(c.productId === productId && c.variantId === variantId));
  saveCart();
  updateCartUI();
  renderCatalog();
}

function computeSubtotal() {
  let subtotal = 0;
  for (const item of state.cart) {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
    subtotal += variant.price * item.quantity;
  }
  return subtotal;
}

async function revalidateCoupon(subtotal) {
  if (!state.appliedCoupon || subtotal === 0) {
    state.couponDiscount = 0;
    return;
  }
  try {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: state.appliedCoupon, subtotal })
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      state.couponDiscount = data.discount;
      els.couponMessage.textContent = `✓ ${data.coupon.code} applied: ${data.coupon.label}`;
      els.couponMessage.classList.remove('error');
    } else {
      state.couponDiscount = 0;
      els.couponMessage.textContent = data.message || 'Coupon condition not met yet.';
      els.couponMessage.classList.add('error');
    }
  } catch {
    state.couponDiscount = 0;
  }
}

async function updateCartUI() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  els.cartCountBadge.textContent = String(totalCount);

  const subtotal = computeSubtotal();
  await revalidateCoupon(subtotal);

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  els.deliveryProgressFill.style.width = `${pct}%`;

  if (subtotal === 0) {
    els.cartDeliveryStatus.textContent = `Add ₹${FREE_DELIVERY_THRESHOLD} for FREE chilled delivery`;
  } else if (remaining > 0) {
    els.cartDeliveryStatus.textContent = `Add ${formatINR(remaining)} more for FREE 15-min delivery!`;
  } else {
    els.cartDeliveryStatus.textContent = '🎉 Unlocked FREE 2°C Express Delivery!';
  }

  if (!state.cart.length) {
    els.cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <h4>Your chilled box is empty</h4>
        <p>Add ice-cold colas, mango coolers, or party crates to get started.</p>
        <button type="button" class="btn-purple-solid" id="browseFromEmptyCartBtn">Browse Cold Drinks</button>
      </div>
    `;
    const btn = document.getElementById('browseFromEmptyCartBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        closeCart();
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      });
    }
    els.cartFooter.hidden = true;
    return;
  }

  els.cartFooter.hidden = false;
  els.couponInput.value = state.appliedCoupon;

  els.cartItemsContainer.innerHTML = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return '';
      const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      return `
        <div class="cart-item">
          <div class="cart-item-art">${renderProductSVG(product, 44)}</div>
          <div class="cart-item-info">
            <h4>${product.name}</h4>
            <small>${variant.label} • ${formatINR(variant.price)} each</small>
            <span class="cart-item-price">${formatINR(variant.price * item.quantity)}</span>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${product.id}|${variant.id}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-inc="${product.id}|${variant.id}">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-cart-rm="${product.id}|${variant.id}">Remove</button>
          </div>
        </div>
      `;
    })
    .join('');

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 29;
  const total = Math.max(0, subtotal - state.couponDiscount + deliveryFee);

  els.billSubtotal.textContent = formatINR(subtotal);
  if (state.couponDiscount > 0) {
    els.billDiscountRow.hidden = false;
    els.billDiscount.textContent = `-${formatINR(state.couponDiscount)}`;
  } else {
    els.billDiscountRow.hidden = true;
  }
  els.billDelivery.textContent = deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee);
  els.billTotal.textContent = formatINR(total);
}

function openCart() {
  els.cartDrawer.classList.add('open');
  els.cartBackdrop.classList.add('open');
}

function closeCart() {
  els.cartDrawer.classList.remove('open');
  els.cartBackdrop.classList.remove('open');
}

function openQuickView(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  const selected = getSelectedVariant(product);

  els.quickViewContent.innerHTML = `
    <div class="quick-view-grid">
      <div class="quick-view-art">${renderProductSVG(product, 138)}</div>
      <div>
        <span class="program-badge ${getBadgeClass(product.badgeTone)}">${product.badge}</span>
        <h3 style="font-size:22px;color:#501C58;margin-bottom:4px;">${product.name}</h3>
        <p style="font-size:14px;color:#655C6E;margin-bottom:8px;">${product.tagline}</p>
        <div style="font-size:13px;font-weight:700;color:#8A5A00;">★ ${product.rating} (${product.reviewsCount} reviews) • ${product.calories}</div>
        <div class="flavor-notes">
          ${product.flavorNotes.map((n) => `<span>${n}</span>`).join('')}
        </div>
        <div class="variant-selector" id="qvVariants">
          ${product.variants
            .map(
              (v) => `
              <button type="button" class="variant-btn ${v.id === selected.id ? 'active' : ''}" data-qv-variant="${v.id}">
                ${v.label} — ${formatINR(v.price)}
              </button>
            `
            )
            .join('')}
        </div>
        <button type="button" class="btn-gradient-cta" id="qvAddBtn">
          Add to Chilled Cart — ${formatINR(selected.price)}
        </button>
      </div>
    </div>
  `;

  let activeVar = selected;
  const qvVariants = document.getElementById('qvVariants');
  const qvAddBtn = document.getElementById('qvAddBtn');

  qvVariants.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qv-variant]');
    if (!btn) return;
    const vid = btn.getAttribute('data-qv-variant');
    activeVar = product.variants.find((v) => v.id === vid) || product.variants[0];
    state.selectedVariants[product.id] = activeVar.id;
    qvVariants.querySelectorAll('.variant-btn').forEach((b) => b.classList.toggle('active', b === btn));
    qvAddBtn.textContent = `Add to Chilled Cart — ${formatINR(activeVar.price)}`;
    renderCatalog();
  });

  qvAddBtn.addEventListener('click', () => {
    addToCart(product.id, activeVar.id, 1);
    els.quickViewModal.hidden = true;
    openCart();
  });

  els.quickViewModal.hidden = false;
}

function openCheckoutModal() {
  if (!state.cart.length) {
    showToast('Add some cold drinks to your cart first!');
    return;
  }
  const subtotal = computeSubtotal();
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 29;
  const total = Math.max(0, subtotal - state.couponDiscount + deliveryFee);
  const count = state.cart.reduce((s, c) => s + c.quantity, 0);

  els.checkoutSummaryBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
      <span>Items (${count})</span><strong>${formatINR(subtotal)}</strong>
    </div>
    ${
      state.couponDiscount > 0
        ? `<div style="display:flex;justify-content:space-between;color:#16A34A;margin-bottom:4px;">
            <span>Discount (${state.appliedCoupon})</span><strong>-${formatINR(state.couponDiscount)}</strong>
          </div>`
        : ''
    }
    <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
      <span>2°C Chilled Delivery</span><strong>${deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</strong>
    </div>
    <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px solid #DFD2E5;font-size:15px;color:#501C58;">
      <strong>Total Payable</strong><strong>${formatINR(total)}</strong>
    </div>
  `;

  // Pre-fill from quick order form if entered
  const qoName = document.getElementById('qoName').value.trim();
  const qoPhone = document.getElementById('qoPhone').value.trim();
  const qoPin = document.getElementById('qoPincode').value.trim();
  if (qoName && !document.getElementById('coName').value) document.getElementById('coName').value = qoName;
  if (qoPhone && !document.getElementById('coPhone').value) document.getElementById('coPhone').value = qoPhone;
  if (qoPin && !document.getElementById('coPincode').value) document.getElementById('coPincode').value = qoPin;

  els.checkoutFormView.hidden = false;
  els.orderSuccessView.hidden = true;
  els.checkoutError.hidden = true;
  closeCart();
  els.checkoutModal.hidden = false;
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  els.checkoutError.hidden = true;

  const customer = {
    name: document.getElementById('coName').value.trim(),
    phone: document.getElementById('coPhone').value.trim(),
    address: document.getElementById('coAddress').value.trim(),
    pincode: document.getElementById('coPincode').value.trim()
  };
  const paymentMethod = document.getElementById('coPayment').value;

  const submitBtn = document.getElementById('placeOrderBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Placing Chilled Order...';

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer,
        paymentMethod,
        couponCode: state.appliedCoupon,
        items: state.cart
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not place order');
    }

    const order = data.order;
    state.cart = [];
    state.appliedCoupon = '';
    state.couponDiscount = 0;
    saveCart();
    saveCoupon('');
    await updateCartUI();
    renderCatalog();

    els.checkoutForm.reset();
    els.checkoutFormView.hidden = true;
    els.orderSuccessView.hidden = false;
    els.orderSuccessView.innerHTML = `
      <div class="order-success-box">
        <div class="success-check">✓</div>
        <span class="program-badge badge-purple">ORDER CONFIRMED</span>
        <h3 style="font-size:24px;color:#501C58;margin-bottom:4px;">Your drinks are chilling &amp; packing!</h3>
        <p style="font-size:14px;color:#655C6E;">Estimated arrival: <strong>15 minutes</strong> at ${escapeHtml(order.customer.pincode)}</p>

        <div class="order-receipt-card">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span>Order ID</span><strong>${order.orderId}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span>Payment</span><strong>${escapeHtml(order.paymentMethod)}</strong>
          </div>
          <div style="border-top:1px dashed #DFD2E5;padding-top:8px;margin-top:8px;">
            ${order.normalizedItems
              .map(
                (i) => `
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <span>${i.quantity}x ${escapeHtml(i.name)} (${escapeHtml(i.variantLabel)})</span>
                <strong>${formatINR(i.lineTotal)}</strong>
              </div>
            `
              )
              .join('')}
          </div>
          <div style="display:flex;justify-content:space-between;border-top:1px solid #DFD2E5;padding-top:8px;margin-top:8px;font-size:15px;color:#501C58;">
            <strong>Total Paid</strong><strong>${formatINR(order.total)}</strong>
          </div>
        </div>

        <button type="button" class="btn-gradient-cta" id="doneSuccessOrderBtn">Continue Shopping</button>
      </div>
    `;

    document.getElementById('doneSuccessOrderBtn').addEventListener('click', () => {
      els.checkoutModal.hidden = true;
    });
  } catch (err) {
    els.checkoutError.textContent = err.message;
    els.checkoutError.hidden = false;
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place Chilled Order Now →';
    }
  }
}

async function openOrdersModal() {
  els.ordersModal.hidden = false;
  els.ordersListContainer.innerHTML = '<p style="color:#655C6E;">Loading your chilled orders...</p>';
  try {
    const res = await fetch('/api/orders');
    const data = await res.json();
    const orders = data.orders || [];
    if (!orders.length) {
      els.ordersListContainer.innerHTML = `
        <div style="text-align:center;padding:24px 10px;">
          <p style="color:#655C6E;margin-bottom:12px;">You haven't placed a cold drink order yet.</p>
          <button type="button" class="btn-purple-solid" id="startShoppingFromOrdersBtn">Shop Cold Drinks</button>
        </div>
      `;
      document.getElementById('startShoppingFromOrdersBtn').addEventListener('click', () => {
        els.ordersModal.hidden = true;
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    els.ordersListContainer.innerHTML = orders
      .map(
        (order) => `
        <div class="order-history-item">
          <div class="order-history-top">
            <strong>${order.orderId}</strong>
            <span class="order-status-pill">${escapeHtml(order.status)}</span>
          </div>
          <div style="font-size:12.5px;color:#655C6E;margin-bottom:6px;">
            ${new Date(order.createdAt).toLocaleString()} • ${escapeHtml(order.paymentMethod)} • Pincode ${escapeHtml(order.customer.pincode)}
          </div>
          <div style="font-size:13px;color:#2A2430;">
            ${order.normalizedItems.map((i) => `${i.quantity}x ${escapeHtml(i.name)} (${escapeHtml(i.variantLabel)})`).join(', ')}
          </div>
          <div style="margin-top:6px;font-weight:700;color:#501C58;">Total: ${formatINR(order.total)}</div>
        </div>
      `
      )
      .join('');
  } catch {
    els.ordersListContainer.innerHTML = '<p style="color:#DC2626;">Could not load orders right now.</p>';
  }
}

function syncCategoryPills() {
  els.categoryPills.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === state.activeCategory);
  });
}

function filterAndScroll(category) {
  state.activeCategory = category;
  syncCategoryPills();
  renderCatalog();
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
}

function bindEvents() {
  // Category pills
  els.categoryPills.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-pill');
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    syncCategoryPills();
    renderCatalog();
  });

  // Search & Sort
  els.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCatalog();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  // Header search focus
  document.getElementById('headerSearchFocusBtn').addEventListener('click', () => {
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => els.searchInput.focus(), 350);
  });

  // Nav & Footer filter shortcuts
  document.querySelectorAll('[data-filter-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.mobileNav.classList.remove('open');
      filterAndScroll(btn.getAttribute('data-filter-scroll'));
    });
  });

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => filterAndScroll(btn.getAttribute('data-filter')));
  });

  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-quick-add');
      const prod = state.products.find((p) => p.id === pid);
      if (prod) {
        addToCart(prod.id, prod.variants[0].id, 1);
        openCart();
      }
    });
  });

  // Product Grid delegation
  els.productGrid.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    const productId = target.getAttribute('data-product-id');
    const variantId = target.getAttribute('data-variant-id');

    if (action === 'select-variant') {
      state.selectedVariants[productId] = variantId;
      renderCatalog();
    } else if (action === 'add-cart') {
      addToCart(productId, variantId, 1);
    } else if (action === 'inc-cart') {
      changeCartQuantity(productId, variantId, 1);
    } else if (action === 'dec-cart') {
      changeCartQuantity(productId, variantId, -1);
    } else if (action === 'quick-view') {
      openQuickView(productId);
    }
  });

  // Cart Drawer triggers & actions
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  els.cartBackdrop.addEventListener('click', closeCart);

  els.cartItemsContainer.addEventListener('click', (e) => {
    const dec = e.target.closest('[data-cart-dec]');
    const inc = e.target.closest('[data-cart-inc]');
    const rm = e.target.closest('[data-cart-rm]');
    if (dec) {
      const [pid, vid] = dec.getAttribute('data-cart-dec').split('|');
      changeCartQuantity(pid, vid, -1);
    } else if (inc) {
      const [pid, vid] = inc.getAttribute('data-cart-inc').split('|');
      changeCartQuantity(pid, vid, 1);
    } else if (rm) {
      const [pid, vid] = rm.getAttribute('data-cart-rm').split('|');
      removeFromCart(pid, vid);
    }
  });

  // Coupons
  document.getElementById('applyCouponBtn').addEventListener('click', async () => {
    const code = els.couponInput.value.trim().toUpperCase();
    state.appliedCoupon = code;
    saveCoupon(code);
    await updateCartUI();
  });

  document.querySelectorAll('.chip-coupon').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const code = chip.getAttribute('data-coupon');
      els.couponInput.value = code;
      state.appliedCoupon = code;
      saveCoupon(code);
      await updateCartUI();
    });
  });

  document.getElementById('copyCouponBtn').addEventListener('click', async () => {
    state.appliedCoupon = 'FIZZ20';
    saveCoupon('FIZZ20');
    await updateCartUI();
    showToast('Coupon FIZZ20 applied! Pick your drinks below.');
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  // Hero Quick Order Card mode toggle & submit
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.getAttribute('data-mode');
      const catSelect = document.getElementById('qoCategory');
      if (mode === 'party') {
        catSelect.value = 'house-party-mega-crate';
      } else {
        catSelect.value = 'fizzypop-classic-cola';
      }
    });
  });

  document.getElementById('quickOrderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const productId = document.getElementById('qoCategory').value;
    const packPref = document.getElementById('qoPack').value;
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    const variant = packPref === 'last' ? product.variants[product.variants.length - 1] : product.variants[0];
    addToCart(product.id, variant.id, 1);
    openCart();
  });

  // Modals
  document.getElementById('closeQuickViewBtn').addEventListener('click', () => {
    els.quickViewModal.hidden = true;
  });
  els.quickViewModal.addEventListener('click', (e) => {
    if (e.target === els.quickViewModal) els.quickViewModal.hidden = true;
  });

  document.getElementById('proceedCheckoutBtn').addEventListener('click', openCheckoutModal);
  document.getElementById('closeCheckoutBtn').addEventListener('click', () => {
    els.checkoutModal.hidden = true;
  });
  els.checkoutForm.addEventListener('submit', handleCheckoutSubmit);

  document.getElementById('openOrdersBtn').addEventListener('click', openOrdersModal);
  document.getElementById('mobileOrdersBtn').addEventListener('click', () => {
    els.mobileNav.classList.remove('open');
    openOrdersModal();
  });
  document.getElementById('footerOrdersBtn').addEventListener('click', openOrdersModal);
  document.getElementById('closeOrdersBtn').addEventListener('click', () => {
    els.ordersModal.hidden = true;
  });
  els.ordersModal.addEventListener('click', (e) => {
    if (e.target === els.ordersModal) els.ordersModal.hidden = true;
  });

  document.getElementById('supportToastBtn').addEventListener('click', () => {
    showToast('24x7 Cold Express Support: 1800-200-FIZZ');
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    els.mobileNav.classList.toggle('open');
  });
}

async function init() {
  els.heroIllustrationMount.innerHTML = renderHeroDrinksSVG();
  els.featuredArt1.innerHTML = renderFeaturedArtSVG('classics');
  els.featuredArt2.innerHTML = renderFeaturedArtSVG('party');

  bindEvents();

  try {
    const res = await fetch('/api/products');
    const data = await res.json();
    state.products = data.products || [];
    renderCatalog();
    await updateCartUI();
  } catch {
    els.productGrid.innerHTML = '<div class="empty-catalog"><p>Unable to load products. Please refresh.</p></div>';
  }
}

init();
