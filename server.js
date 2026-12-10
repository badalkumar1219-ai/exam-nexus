const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const PRODUCTS_PATH = path.join(DATA_DIR, 'products.json');
const ORDERS_PATH = path.join(DATA_DIR, 'orders.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const COUPONS = {
  FIZZ20: { code: 'FIZZ20', type: 'percent', value: 20, maxDiscount: 200, minOrder: 200, label: '20% off (up to ₹200)' },
  CHILL50: { code: 'CHILL50', type: 'flat', value: 50, minOrder: 250, label: 'Flat ₹50 off above ₹250' },
  FIRSTDRINK: { code: 'FIRSTDRINK', type: 'percent', value: 15, maxDiscount: 150, minOrder: 100, label: '15% welcome discount' }
};

function readProducts() {
  const raw = fs.readFileSync(PRODUCTS_PATH, 'utf8');
  return JSON.parse(raw);
}

function readOrders() {
  if (!fs.existsSync(ORDERS_PATH)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(ORDERS_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  fs.writeFileSync(ORDERS_PATH, JSON.stringify(orders, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function computeOrderTotals(items, couponCode) {
  const products = readProducts();
  const productMap = new Map(products.map((p) => [p.id, p]));
  const normalizedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Unknown product: ${item.productId}`);
    }
    const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
    const quantity = Math.max(1, Math.min(50, Number.parseInt(item.quantity, 10) || 1));
    const lineTotal = variant.price * quantity;
    subtotal += lineTotal;
    normalizedItems.push({
      productId: product.id,
      name: product.name,
      variantId: variant.id,
      variantLabel: variant.label,
      unitPrice: variant.price,
      quantity,
      lineTotal
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const key = String(couponCode).trim().toUpperCase();
    const coupon = COUPONS[key];
    if (coupon && subtotal >= coupon.minOrder) {
      if (coupon.type === 'percent') {
        discount = Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.value) / 100));
      } else {
        discount = coupon.value;
      }
      appliedCoupon = coupon.code;
    }
  }

  const deliveryFee = subtotal >= 299 || subtotal === 0 ? 0 : 29;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return { normalizedItems, subtotal, discount, deliveryFee, total, appliedCoupon };
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal server error');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok', service: 'chillbuzz-ecommerce' });
  }

  if (pathname === '/api/products' && req.method === 'GET') {
    const products = readProducts();
    const category = url.searchParams.get('category');
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();

    const filtered = products.filter((p) => {
      const catMatch = !category || category === 'all' || p.category === category || (category === 'zero-sugar' && p.sugarFree);
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.flavorNotes.some((n) => n.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
    return sendJson(res, 200, { products: filtered });
  }

  if (pathname === '/api/coupons/validate' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const code = String(body.code || '').trim().toUpperCase();
      const subtotal = Number(body.subtotal) || 0;
      const coupon = COUPONS[code];
      if (!coupon) {
        return sendJson(res, 404, { valid: false, message: 'Invalid coupon code. Try FIZZ20 or CHILL50.' });
      }
      if (subtotal < coupon.minOrder) {
        return sendJson(res, 400, {
          valid: false,
          message: `Minimum order of ₹${coupon.minOrder} required for ${coupon.code}.`
        });
      }
      const discount =
        coupon.type === 'percent'
          ? Math.min(coupon.maxDiscount, Math.round((subtotal * coupon.value) / 100))
          : coupon.value;
      return sendJson(res, 200, { valid: true, coupon, discount });
    } catch (err) {
      return sendJson(res, 400, { valid: false, message: err.message });
    }
  }

  if (pathname === '/api/orders' && req.method === 'GET') {
    const orders = readOrders();
    return sendJson(res, 200, { orders: orders.slice(0, 20) });
  }

  if (pathname === '/api/orders' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const customer = body.customer || {};
      const items = Array.isArray(body.items) ? body.items : [];
      if (!items.length) {
        return sendJson(res, 400, { error: 'Your cart is empty.' });
      }
      if (!customer.name || !customer.phone || !customer.address || !customer.pincode) {
        return sendJson(res, 400, { error: 'Please complete name, phone, address, and pincode.' });
      }

      const totals = computeOrderTotals(items, body.couponCode);
      const order = {
        orderId: `CBZ-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
        createdAt: new Date().toISOString(),
        status: 'Chilling & Packing (ETA 15 mins)',
        paymentMethod: body.paymentMethod || 'UPI',
        customer: {
          name: String(customer.name).trim(),
          phone: String(customer.phone).trim(),
          address: String(customer.address).trim(),
          pincode: String(customer.pincode).trim()
        },
        ...totals
      };

      const orders = readOrders();
      orders.unshift(order);
      saveOrders(orders.slice(0, 100));

      return sendJson(res, 201, { order });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Unable to place order' });
    }
  }

  if (req.method === 'GET') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`ChillBuzz Cold Drink Store running at http://localhost:${PORT}`);
});
