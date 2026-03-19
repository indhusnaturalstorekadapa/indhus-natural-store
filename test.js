/**
 * test.js — Indhu's Natural Farm
 * Dynamic UI from API + Persistent Cart + Size Variants + Professional WhatsApp Invoice
 * 
 * This file replaces the inline <script> in index.html.
 * ALL original functionality is preserved: logo animation, marquee, reviews, etc.
 */

// ═══════════════════════════════════════════════════════════
// 🌐 ASSETS & HELPERS
// ═══════════════════════════════════════════════════════════
function optimizeImage(url) {
  if (!url) return url;
  if (url.includes('images.weserv.nl')) return url;
  if (url.includes('google.com') || url.includes('googleusercontent.com')) return url; // Skip proxying private google links
  if (url.startsWith('http') || url.includes('.')) {
    // Strip http/https if present to let weserv handle it gracefully, or just encode as is
    return `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^https?:\/\//, ''))}&w=400&h=400&fit=cover&output=webp`;
  }
  return url;
}

// ═══════════════════════════════════════════════════════════
// 📦 HARDCODED FALLBACK PRODUCTS (existing catalog)
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 🔧 STATE
// ═══════════════════════════════════════════════════════════
let categories = [...FALLBACK_CATEGORIES];
let products = categories.flatMap(c => c.products);
let cart = {};

// ═ COUPON STATE ═
const DELIVERY_FEE = 199;
const COUPONS = [
  { code: 'SAVE100', minOrder: 1499, discount: 100, desc: 'Save ₹100 on orders above ₹1,499' },
  { code: 'SAVE150', minOrder: 1999, discount: 150, desc: 'Save ₹150 on orders above ₹1,999' },
  { code: 'SAVE250', minOrder: 2999, discount: 250, desc: 'Save ₹250 on orders above ₹2,999' },
];
let appliedCoupon = null;   // { code, discount, desc }
let couponListOpen = false;

// Track selected size per product (default to size1)
let selectedSizes = {};

// Emoji/icon mapping for sections from the API
const SECTION_ICONS = {
  'Pure Ghee': '🐄', 'pure-ghee': '🐄', 'Ghee': '🐄', 'ghee': '🐄',
  'Honey': '🍯', 'honey': '🍯',
  'Oils': '🫒', 'oils': '🫒', 'Cold Pressed Oils': '🫒',
  'Dry Fruit Combo': '🎁', 'dry-fruit-combo': '🎁', 'Combos': '🎁', 'Dry Fruit Combos': '🎁',
  'Pickles': '🍗', 'pickles': '🍗', 'Non Veg Pickles': '🍗', 'non-veg-pickles': '🍗',
  'Coming Soon': '🔜', 'coming-soon': '🔜',
  'Dry Fruits': '🥜', 'dry-fruits': '🥜',
  'Chocolates': '🍫', 'chocolates': '🍫',
  'Seeds': '🌿', 'seeds': '🌿',
  'Laddoos': '🟡', 'laddoos': '🟡', 'Healthy Ladoo': '🟡', 'healthy-ladoo': '🟡',
  'Snacks': '🍿', 'snacks': '🍿',
};

// Color class cycling for API products
const COLOR_CLASSES = ['pc1', 'pc2', 'pc3', 'pc4', 'pc5', 'pc6', 'pc7', 'pc8'];

// ═══════════════════════════════════════════════════════════
// 🔄 SYNC — Fetch from /api/products (proxies Google Sheet)
// ═══════════════════════════════════════════════════════════
const CACHED_CATEGORIES_KEY = 'indhus_categories_v1';

async function fetchAndMergeProducts() {
  // Optimistic UI load from cache for instant rendering
  let loadedFromCache = false;
  try {
    const cached = localStorage.getItem(CACHED_CATEGORIES_KEY);
    if (cached) {
      const parsedCat = JSON.parse(cached);
      if (parsedCat && parsedCat.length > 0) {
        categories = parsedCat;
        products = categories.flatMap(c => c.products);
        rebuildFilterTabs();
        renderProducts();
        restoreCart();
        renderDrawer();
        loadedFromCache = true;
      }
    }
  } catch (err) {
    console.warn('Cache read failed:', err);
  }

  if (!loadedFromCache) {
    rebuildFilterTabs();
    renderProducts();
    restoreCart();
    renderDrawer();
  }

  try {
    // Add timestamp to bypass browser cache
    const resp = await fetch('/api/products');
    if (!resp.ok) throw new Error('API returned ' + resp.status);
    const data = await resp.json();

    if (data.success && data.allProducts && data.allProducts.length > 0) {
      // FULL REPLACE: wipe fallback, build from API only
      const apiCategories = [];

      Object.entries(data.sections).forEach(([sectionName, apiProducts]) => {
        const sectionId = sectionName.toLowerCase().replace(/\s+/g, '-');
        const catProducts = apiProducts.map((apiProd, idx) => {
          const prodId = apiProd.id || (9000 + idx);
          const isComingSoon = sectionName.toLowerCase().includes('coming soon') ||
            (apiProd.in_stock || '').toString().toLowerCase() === 'coming soon' ||
            (Number(apiProd.price1) === 0 && Number(apiProd.mrp1) === 0);

          // Build sizes array from new sheet columns
          const sizes = [];
          const s1 = (apiProd.size1 || '').toString().trim();
          const p1 = Number(apiProd.price1) || 0;
          const m1 = Number(apiProd.mrp1) || 0;
          if (s1) {
            sizes.push({ label: s1, price: p1, mrp: m1 });
          }
          const s2 = (apiProd.size2 || '').toString().trim();
          const p2 = Number(apiProd.price2) || 0;
          const m2 = Number(apiProd.mrp2) || 0;
          if (s2 && (p2 > 0 || m2 > 0)) {
            sizes.push({ label: s2, price: p2, mrp: m2 });
          }

          // Fallback: if no sizes found, use old columns
          if (sizes.length === 0) {
            const oldUnit = (apiProd.unit || apiProd.size1 || '-').toString().trim();
            const oldPrice = Number(apiProd.sale_price) || Number(apiProd.price1) || 0;
            const oldMrp = Number(apiProd.mrp) || Number(apiProd.mrp1) || 0;
            sizes.push({ label: oldUnit, price: oldPrice, mrp: oldMrp });
          }

          const hasSizeVariants = sizes.length > 1;
          // Default selected size is the first one
          const defaultPrice = sizes[0].price;
          const defaultMrp = sizes[0].mrp;

          return {
            id: Number(prodId),
            name: apiProd.product_name || 'Unknown',
            tag: sizes[0].label.toUpperCase(),
            icon: SECTION_ICONS[sectionName] || SECTION_ICONS[sectionId] || '🛒',
            image_url: apiProd.image || apiProd.image_url || null,
            image2_url: apiProd.image2 || apiProd.image2_url || null,
            price: defaultPrice,
            mrp: defaultMrp,
            sizes: sizes,
            hasSizeVariants: hasSizeVariants,
            cls: COLOR_CLASSES[(Number(prodId) - 1) % COLOR_CLASSES.length],
            desc: apiProd.description || (function(){
              const n = (apiProd.product_name || '').trim();
              if (n === '699 Combo') return '· Kaju 100g · Badam 100g · Dry Dates 200g · Chia Seeds 200g · Sabja Seeds 200g · Flax Seeds 200g · Dry Sweet Amla 200g · Organic Jaggery Powder 250g · Sprouted Ragi Malt 250g';
              if (n === '999 Combo') return '· Kaju 200g · Badam 200g · Pumpkin Seeds 200g · Chia Seeds 250g · Flax Seeds 250g · Sesame Seeds 250g · Foxtail Millets 300g · Sprouted Ragi Malt 300g · Organic Jaggery 300g · Brown Rice 500g';
              if (n === '1199 Combo') return '· Kaju 200g · Badam 200g · Pumpkin 200g · Sunflower Seeds 250g · Flax Seeds 250g · Red Cherries 150g · Chia Seeds 150g · Sabja Seeds 150g · Foxtail Millets 300g · Organic Jaggery 300g · Sprouted Ragi Malt 300g · Brown Rice 500g · Pure Mountain Honey 150g';
              return '';
            })(),
            in_stock: isComingSoon ? false : (apiProd.in_stock || 'Yes').toString().toLowerCase() === 'yes',
            comingSoon: isComingSoon,
            fromAPI: true
          };
        });

        apiCategories.push({
          id: sectionId,
          label: sectionName.toUpperCase(),
          title: sectionName,
          bg: apiCategories.length % 2 === 0 ? '#F4EBE0' : '#FBF5E8',
          products: catProducts
        });
      });

      if (apiCategories.length > 0) {
        categories = apiCategories;
        products = categories.flatMap(c => c.products);

        // Save to cache for next instant load
        try {
          localStorage.setItem(CACHED_CATEGORIES_KEY, JSON.stringify(categories));
        } catch (err) { }
      }

      rebuildFilterTabs();
      console.log('✅ Sheet sync complete:', data.totalProducts, 'products from Google Sheet');
    }
  } catch (err) {
    console.warn('⚠️ Sheet sync failed, using fallback data:', err.message);
  }

  renderProducts();
  restoreCart();
  renderDrawer();
}

// ═══════════════════════════════════════════════════════════
// 🏷️ REBUILD FILTER TABS (if new sections from API)
// ═══════════════════════════════════════════════════════════
function rebuildFilterTabs() {
  const tabContainer = document.getElementById('filter-tabs');
  if (!tabContainer) return;

  tabContainer.innerHTML = '';

  // Add tabs for each category
  categories.forEach((cat, index) => {
    const btn = document.createElement('button');
    btn.className = 'ftab';
    btn.setAttribute('data-cat', cat.id);
    btn.textContent = cat.label;
    btn.onclick = () => filterProducts(cat.id);
    tabContainer.appendChild(btn);
  });
}

// ═══════════════════════════════════════════════════════════
// 📐 SIZE SELECTOR — Get current size for a product
// ═══════════════════════════════════════════════════════════
function getSelectedSizeIndex(productId) {
  return selectedSizes[productId] || 0;
}

function getProductPriceForSize(product, sizeIndex) {
  if (!product.sizes || !product.sizes[sizeIndex]) return { price: product.price, mrp: product.mrp };
  return { price: product.sizes[sizeIndex].price, mrp: product.sizes[sizeIndex].mrp };
}

function selectSize(productId, sizeIndex) {
  selectedSizes[productId] = sizeIndex;
  const p = products.find(x => x.id === productId);
  if (!p) return;

  // Update price display on the card
  const priceEl = document.getElementById('pprice-' + productId);
  const { price, mrp } = getProductPriceForSize(p, sizeIndex);
  if (priceEl) {
    const priceHTML = mrp && mrp > price
      ? `<span style="text-decoration:line-through;color:#999;font-size:0.75rem;margin-right:4px;">₹${mrp.toLocaleString('en-IN')}</span><sup>₹</sup>${price.toLocaleString('en-IN')}`
      : `<sup>₹</sup>${price.toLocaleString('en-IN')}`;
    priceEl.innerHTML = priceHTML;
  }

  // Update size button active states
  const btns = document.querySelectorAll(`.size-btn[data-pid="${productId}"]`);
  btns.forEach(btn => {
    btn.classList.toggle('size-active', Number(btn.dataset.sidx) === sizeIndex);
  });

  // If item is in cart with old size, update it
  // Cart keys include size info: "productId-sizeIndex"
  // Actually, when size changes, we just update the display. Cart adds with current selected size.
}

// ═══════════════════════════════════════════════════════════
// 🎯 DYNAMIC CARD BUTTONS
// ═══════════════════════════════════════════════════════════
function getCartKey(productId, sizeIndex) {
  return `${productId}-${sizeIndex}`;
}

function renderCardButton(id) {
  const p = products.find(x => x.id === id);
  if (!p) return '';
  const isComingSoon = p.comingSoon || (p.price === 0 && p.tag === 'COMING SOON');
  const outOfStock = p.in_stock === false;

  // Hide Add to Cart for Coming Soon products
  if (isComingSoon) {
    return `<span style="font-family:'DM Mono',monospace;font-size:0.6rem;letter-spacing:2px;text-transform:uppercase;color:var(--amber);opacity:0.8;">Coming Soon</span>`;
  }

  const sizeIdx = getSelectedSizeIndex(id);
  const cartKey = getCartKey(id, sizeIdx);
  const addBtnDisabled = outOfStock ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : '';

  if (cart[cartKey]) {
    return `<div class="card-qrow">
              <button class="card-qbtn" onclick="changeQty('${cartKey}', -1)">−</button>
              <span class="card-qval">${cart[cartKey].qty}</span>
              <button class="card-qbtn" onclick="changeQty('${cartKey}', 1)">+</button>
            </div>`;
  } else {
    return `<button class="addcart" onclick="addItem(${id})" ${addBtnDisabled}>Add to Cart</button>`;
  }
}

function refreshCardButtons() {
  products.forEach(p => {
    const container = document.getElementById('pbc-' + p.id);
    if (container) {
      container.innerHTML = renderCardButton(p.id);
    }
  });
}

// ═══════════════════════════════════════════════════════════
// 🎨 PRODUCT RENDERING
// ═══════════════════════════════════════════════════════════
function renderSizeSelector(product) {
  if (!product.hasSizeVariants || !product.sizes || product.sizes.length <= 1) return '';
  const selectedIdx = getSelectedSizeIndex(product.id);

  return `<div class="size-selector">
    ${product.sizes.map((s, i) => `<button class="size-btn ${i === selectedIdx ? 'size-active' : ''}" data-pid="${product.id}" data-sidx="${i}" onclick="selectSize(${product.id}, ${i})">${s.label}</button>`).join('')}
  </div>`;
}

function filterProducts(cat) {
  document.querySelectorAll('.ftab').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
  });

  let displayProducts = [];
  const category = categories.find(c => c.id === cat);
  displayProducts = category ? category.products : [];

  document.getElementById('pgrid').innerHTML = displayProducts.map((p, idx) => {
    const isComingSoon = p.comingSoon || (p.price === 0 && p.tag === 'COMING SOON');
    const outOfStock = p.in_stock === false && !isComingSoon;
    const stockBadge = isComingSoon
      ? '<div style="position:absolute;top:10px;right:10px;background:var(--amber);color:var(--black);padding:4px 10px;border-radius:20px;font-size:0.6rem;font-family:\'DM Mono\',monospace;letter-spacing:1px;text-transform:uppercase;z-index:2;font-weight:600;">Coming Soon</div>'
      : outOfStock ? '<div style="position:absolute;top:10px;right:10px;background:#ff4444;color:white;padding:4px 10px;border-radius:20px;font-size:0.6rem;font-family:\'DM Mono\',monospace;letter-spacing:1px;text-transform:uppercase;z-index:2;">Out of Stock</div>' : '';

    // Get current selected size pricing
    const sizeIdx = getSelectedSizeIndex(p.id);
    const { price, mrp } = getProductPriceForSize(p, sizeIdx);

    const priceDisplay = isComingSoon
      ? '<span style="font-family:\'DM Mono\',monospace;font-size:0.7rem;letter-spacing:1px;color:var(--amber-light);opacity:0.7;">TBA</span>'
      : `${mrp && mrp > price ? '<span style="text-decoration:line-through;color:#999;font-size:0.75rem;margin-right:4px;">₹' + mrp.toLocaleString('en-IN') + '</span>' : ''}<sup>₹</sup>${price.toLocaleString('en-IN')}`;

    const sizeSelector = renderSizeSelector(p);

    const isImg = !!p.image_url;
    const lazyAttr = idx < 6 ? '' : ' loading="lazy"';
    let mediaHTML = '';

    if (isImg) {
      if (p.image2_url) {
        mediaHTML = `<div class="product-gallery">
            <img class="pg-img swipe-hint" src="${optimizeImage(p.image_url)}" alt="${p.name} 1"${lazyAttr} onload="this.parentElement.parentElement.classList.remove('loading');">
            <img class="pg-img" src="${optimizeImage(p.image2_url)}" alt="${p.name} 2" loading="lazy">
            <img class="pg-img" aria-hidden="true" src="${optimizeImage(p.image_url)}" alt="${p.name} loop" loading="lazy">
          </div>`;
      } else {
        mediaHTML = `<img src="${optimizeImage(p.image_url)}" alt="${p.name}"${lazyAttr} onload="this.parentElement.classList.remove('loading'); this.classList.add('loaded');">`;
      }
    } else {
      mediaHTML = `<div class="pcard-glow"></div><div class="pcard-emoji">${p.icon}</div>`;
    }

    return `
    <div class="pcard ${p.cls} reveal visible" style="opacity:1; transform:translateY(0); animation: fadeInCard 0.4s ease forwards;${outOfStock || isComingSoon ? 'opacity:0.7;' : ''}">
      <div class="pcard-top ${isImg ? 'loading' : ''}">${stockBadge}${mediaHTML}</div>
      <div class="pcard-body">
        <div class="pcard-tag">${p.hasSizeVariants ? p.name : p.tag}</div>
        <div class="pcard-name">${p.name}</div>
        ${sizeSelector}
        <div class="pcard-desc">${p.desc}</div>
        <div class="pcard-foot">
          <div class="pcard-price" id="pprice-${p.id}">${priceDisplay}</div>
          <div id="pbc-${p.id}" class="pcard-btn-container">${renderCardButton(p.id)}</div>
        </div>
      </div>
    </div>`;
  }).join('');

  setupGalleries();
}

function setupGalleries() {
  document.querySelectorAll('.product-gallery').forEach(gallery => {
    if (gallery.dataset.autoScrollInit) return;
    gallery.dataset.autoScrollInit = 'true';

    let scrollInterval;
    let autoScroll = true;
    let index = 0;
    const images = gallery.querySelectorAll('.pg-img');
    const imageCount = images.length;
    if (imageCount <= 1) return;

    function startAutoScroll() {
      clearInterval(scrollInterval);
      scrollInterval = setInterval(() => {
        if (!autoScroll) return;
        index++;
        gallery.scrollTo({ left: gallery.clientWidth * index, behavior: 'smooth' });

        if (index === imageCount - 1) {
          // Wait for the smooth scroll to finish, then instantly snap back to the hidden first image
          setTimeout(() => {
            gallery.scrollTo({ left: 0, behavior: 'auto' });
            index = 0;
          }, 600);
        }
      }, 3500); // Auto-scroll every 3.5 seconds
    }

    function stopAutoScroll() {
      autoScroll = false;
      clearInterval(scrollInterval);
    }

    startAutoScroll();

    // Pause on interaction
    gallery.addEventListener('touchstart', stopAutoScroll, { passive: true });
    gallery.addEventListener('pointerdown', stopAutoScroll);
    gallery.addEventListener('mouseenter', stopAutoScroll);

    // Resume when mouse leaves
    gallery.addEventListener('mouseleave', () => {
      autoScroll = true;
      startAutoScroll();
    });
  });
}

function renderSkeletons() {
  const skel = Array(8).fill(`
    <div class="pcard reveal visible" style="opacity:1; transform:translateY(0); background:white;">
      <div class="pcard-top loading" style="background:#F4EBE0;"></div>
      <div class="pcard-body">
        <div style="height:10px; width:30%; background:#F4EBE0; margin-bottom:8px; border-radius:4px;"></div>
        <div style="height:14px; width:70%; background:#F4EBE0; margin-bottom:12px; border-radius:4px;"></div>
        <div style="height:28px; width:100%; background:#F4EBE0; margin-bottom:16px; border-radius:20px;"></div>
        <div style="height:12px; width:100%; background:#F4EBE0; margin-bottom:10px; border-radius:4px;"></div>
        <div style="height:12px; width:80%; background:#F4EBE0; margin-bottom:20px; border-radius:4px;"></div>
        <div class="pcard-foot" style="display:flex; align-items:center; justify-content:space-between;">
           <div style="height:24px; width:30%; background:#F4EBE0; border-radius:4px;"></div>
           <div style="height:32px; width:80px; background:#F4EBE0; border-radius:50px;"></div>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('pgrid').innerHTML = skel;
}

function renderProducts() {
  if (categories.length > 0) {
    filterProducts(categories[0].id);
  } else {
    document.getElementById('pgrid').innerHTML = '';
  }
}

// ═══════════════════════════════════════════════════════════
// 🛒 PERSISTENT CART (localStorage)
// ═══════════════════════════════════════════════════════════
const CART_KEY = 'indhus_cart';

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.warn('Cart save failed:', e);
  }
}

function restoreCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Re-link with current product data (prices may have changed from API)
      Object.keys(parsed).forEach(key => {
        const parts = key.split('-');
        const productId = Number(parts[0]);
        const sizeIdx = Number(parts[1]) || 0;
        const currentProduct = products.find(p => p.id === productId);
        if (currentProduct) {
          const { price, mrp } = getProductPriceForSize(currentProduct, sizeIdx);
          const sizeLabel = currentProduct.sizes && currentProduct.sizes[sizeIdx]
            ? currentProduct.sizes[sizeIdx].label
            : currentProduct.tag;
          const newKey = getCartKey(productId, sizeIdx);
          cart[newKey] = {
            ...currentProduct,
            price: price,
            mrp: mrp,
            sizeLabel: sizeLabel,
            sizeIdx: sizeIdx,
            qty: parsed[key].qty || 1
          };
        }
      });
      updateBadge();
      renderDrawer();
      refreshCardButtons();
    }
  } catch (e) {
    console.warn('Cart restore failed:', e);
    cart = {};
  }
}

function addItem(id) {
  const p = products.find(x => x.id === id);
  if (!p || p.in_stock === false) return;

  const sizeIdx = getSelectedSizeIndex(id);
  const cartKey = getCartKey(id, sizeIdx);
  const { price, mrp } = getProductPriceForSize(p, sizeIdx);
  const sizeLabel = p.sizes && p.sizes[sizeIdx] ? p.sizes[sizeIdx].label : p.tag;

  if (cart[cartKey]) {
    cart[cartKey].qty++;
  } else {
    cart[cartKey] = {
      ...p,
      price: price,
      mrp: mrp,
      sizeLabel: sizeLabel,
      sizeIdx: sizeIdx,
      qty: 1
    };
  }
  saveCart();
  updateBadge(); renderDrawer(); refreshCardButtons(); showToast(`🍯 ${p.name} (${sizeLabel}) added!`);
  bounceBadge();
}

function changeQty(cartKey, d) {
  if (!cart[cartKey]) return;
  cart[cartKey].qty += d;
  if (cart[cartKey].qty <= 0) delete cart[cartKey];
  saveCart();
  updateBadge(); renderDrawer(); refreshCardButtons();
}

function removeItem(cartKey) {
  delete cart[cartKey];
  saveCart();
  updateBadge(); renderDrawer(); refreshCardButtons();
}

function updateBadge() {
  const total = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  document.getElementById('cbadge').textContent = total;
  // Floating badge
  const fcb = document.getElementById('fcBadge');
  if (fcb) {
    fcb.textContent = total;
    fcb.classList.toggle('empty', total === 0);
  }
}

// ═ COUPON HELPERS ═
function getSubtotal() {
  return Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);
}

function getBestCoupon(subtotal) {
  // Returns the highest eligible coupon based on subtotal
  const eligible = COUPONS.filter(c => subtotal >= c.minOrder);
  if (!eligible.length) return null;
  return eligible.reduce((best, c) => c.discount > best.discount ? c : best);
}

function renderCouponSection() {
  const el = document.getElementById('cart-coupon-section');
  if (!el) return;
  const subtotal = getSubtotal();
  if (subtotal === 0) { el.innerHTML = ''; return; }

  const arrowClass = couponListOpen ? 'open' : '';
  const listStyle = couponListOpen ? '' : 'display:none;';

  const couponRows = COUPONS.map(c => {
    const isApplied = appliedCoupon && appliedCoupon.code === c.code;
    const isEligible = subtotal >= c.minOrder;
    let itemClass = '';
    if (isApplied) itemClass = 'applied';
    else if (isEligible) itemClass = 'eligible';

    let btnHTML = '';
    if (isApplied) {
      btnHTML = `<button class="coupon-apply-btn applied-btn" onclick="removeCoupon()" title="Remove coupon">✓ Applied &middot; Remove</button>`;
    } else if (isEligible) {
      btnHTML = `<button class="coupon-apply-btn" onclick="applyCoupon('${c.code}')">Apply</button>`;
    } else {
      const need = (c.minOrder - subtotal).toLocaleString('en-IN');
      btnHTML = `<button class="coupon-apply-btn" disabled title="Add ₹${need} more">Need ₹${need} more</button>`;
    }

    return `<div class="coupon-item ${itemClass}">
      <div class="coupon-left">
        <span class="coupon-code">${c.code}</span>
        <span class="coupon-desc">${c.desc}</span>
      </div>
      ${btnHTML}
    </div>`;
  }).join('');

  el.innerHTML = `<div class="coupon-section">
    <div class="coupon-header" onclick="toggleCouponList()">
      <div class="coupon-header-left">
        <span class="coupon-tag-icon">🏷</span>
        <span class="coupon-title">${appliedCoupon ? '✓ Coupon Applied' : 'Apply a Coupon'}</span>
      </div>
      <span class="coupon-arrow ${arrowClass}">▾</span>
    </div>
    <div class="coupon-list" style="${listStyle}">${couponRows}</div>
  </div>`;
}

function toggleCouponList() {
  couponListOpen = !couponListOpen;
  renderCouponSection();
}

function applyCoupon(code) {
  const c = COUPONS.find(x => x.code === code);
  if (!c) return;
  const subtotal = getSubtotal();
  if (subtotal < c.minOrder) { showToast('❌ Cart total too low for this coupon.'); return; }
  appliedCoupon = c;
  couponListOpen = false;
  updateCartFooter();
  renderCouponSection();
  showToast(`🏷 ${c.code} applied! You save ₹${c.discount}`);
}

function removeCoupon() {
  appliedCoupon = null;
  couponListOpen = false;
  updateCartFooter();
  renderCouponSection();
  showToast('❌ Coupon removed.');
}

function updateCartFooter() {
  const subtotal = getSubtotal();
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = subtotal + DELIVERY_FEE - discount;

  // Validate applied coupon still qualifies
  if (appliedCoupon && subtotal < appliedCoupon.minOrder) {
    appliedCoupon = null;
    showToast('⚠️ Coupon removed — cart total dropped below minimum.');
  }

  const subtotalEl = document.getElementById('cb-subtotal');
  const deliveryEl = document.getElementById('cb-delivery');
  const savingsEl = document.getElementById('cb-savings');
  const savingsRow = document.getElementById('cb-savings-row');
  const breakdownEl = document.getElementById('cart-breakdown');
  const tamtEl = document.getElementById('tamt');

  if (subtotalEl) subtotalEl.textContent = '₹' + subtotal.toLocaleString('en-IN');
  if (deliveryEl) deliveryEl.textContent = '₹' + DELIVERY_FEE.toLocaleString('en-IN');
  if (savingsEl) savingsEl.textContent = '−₹' + discount.toLocaleString('en-IN');
  if (savingsRow) savingsRow.style.display = discount > 0 ? 'flex' : 'none';
  if (breakdownEl) breakdownEl.style.display = subtotal > 0 ? 'flex' : 'none';
  if (tamtEl) tamtEl.textContent = '₹' + Math.max(0, grandTotal).toLocaleString('en-IN');
}

function renderDrawer() {
  const items = Object.values(cart);
  if (!items.length) {
    document.getElementById('dbody').innerHTML = `<div class="dempty"><div class="dee">🍯</div><p>Your cart is empty.</p><small>Add something golden!</small></div>`;
    document.getElementById('tamt').textContent = '₹0';
    // Reset coupon if cart is cleared
    appliedCoupon = null;
    couponListOpen = false;
    const couponEl = document.getElementById('cart-coupon-section');
    if (couponEl) couponEl.innerHTML = '';
    const breakdownEl = document.getElementById('cart-breakdown');
    if (breakdownEl) breakdownEl.style.display = 'none';
    const dfoot = document.querySelector('.dfoot');
    if (dfoot) dfoot.classList.add('dfoot-hidden');
    return;
  }
  document.getElementById('dbody').innerHTML = items.map(i => {
    const cartKey = getCartKey(i.id, i.sizeIdx || 0);
    const sizeInfo = i.sizeLabel ? ` · ${i.sizeLabel}` : '';
    const cartImage = i.image_url ? `<img src="${optimizeImage(i.image_url)}" alt="${i.name}" style="width:36px;height:36px;object-fit:cover;border-radius:8px;">` : i.icon;
    return `
    <div class="citem">
      <div class="ciemoji" style="display:flex;align-items:center;justify-content:center;">${cartImage}</div>
      <div class="ciinfo"><div class="ciname">${i.name}<span style="font-size:0.7rem;color:var(--ivory-dim);font-weight:300;">${sizeInfo}</span></div><div class="ciprice">₹${(i.price * i.qty).toLocaleString('en-IN')}</div></div>
      <div class="qrow"><button class="qbtn" onclick="changeQty('${cartKey}',-1)">−</button><span class="qval">${i.qty}</span><button class="qbtn" onclick="changeQty('${cartKey}',1)">+</button></div>
      <button class="delbtn" onclick="removeItem('${cartKey}')">🗑</button>
    </div>`;
  }).join('');
  // Show footer
  const dfoot = document.querySelector('.dfoot');
  if (dfoot) dfoot.classList.remove('dfoot-hidden');
  // Render coupon section & update totals
  renderCouponSection();
  updateCartFooter();
}

// ═══════════════════════════════════════════════════════════
// 📱 PROFESSIONAL WHATSAPP INVOICE & ADDRESS MODAL
// ═══════════════════════════════════════════════════════════
function waCheckout() {
  const items = Object.values(cart);
  if (!items.length) { showToast('🛒 Cart is empty!'); return; }

  // Open the custom address modal
  document.getElementById('addr-modal').classList.add('open');
  document.getElementById('addr-overlay').classList.add('open');
}

function closeAddressModal() {
  document.getElementById('addr-modal').classList.remove('open');
  document.getElementById('addr-overlay').classList.remove('open');
}

function submitAddress() {
  const address = document.getElementById('addr-input').value;
  if (!address || address.trim() === "") {
    showToast('❌ Delivery address is required.');
    return;
  }

  const items = Object.values(cart);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = subtotal + DELIVERY_FEE - discount;

  let msg = `🌱 *Indhu's Natural Store - Order Receipt*\n`;
  msg += `━━━━━━━━━━━━━━━━━━\n\n`;
  msg += `🛒 *Items Ordered:*\n\n`;

  items.forEach(i => {
    const sTotal = (i.price * i.qty).toLocaleString('en-IN');
    const sizeInfo = i.sizeLabel ? ` (${i.sizeLabel})` : '';
    msg += `• ${i.icon} ${i.name}${sizeInfo} x ${i.qty} = ₹${sTotal}\n`;
  });

  msg += `\n━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 Subtotal: ₹${subtotal.toLocaleString('en-IN')}\n`;
  msg += `🚚 Delivery Fee: ₹${DELIVERY_FEE}\n`;
  if (appliedCoupon) {
    msg += `🏷 Coupon (${appliedCoupon.code}): −₹${discount}\n`;
  }
  msg += `💵 *Grand Total: ₹${grandTotal.toLocaleString('en-IN')}*\n\n`;
  msg += `📍 *Delivery Address:*\n${address.trim()}\n\n`;
  msg += `🙏 Thank you — Indhu's Natural Store, Kadapa`;

  closeAddressModal();
  window.open(`https://wa.me/918498884566?text=${encodeURIComponent(msg)}`, '_blank');
}

// ═══════════════════════════════════════════════════════════
// 🛒 CART DRAWER OPEN/CLOSE
// ═══════════════════════════════════════════════════════════
function openCart() {
  document.getElementById('drawer').classList.add('open');
  document.getElementById('overlay').classList.add('open');
}
function closeCart() {
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
}

// ═══════════════════════════════════════════════════════════
// 🎯 BADGE BOUNCE
// ═══════════════════════════════════════════════════════════
function bounceBadge() {
  const e = document.getElementById('cbadge');
  e.style.animation = 'none';
  void e.offsetWidth;
  e.style.animation = 'bpop 0.5s cubic-bezier(.36,.07,.19,.97)';
  // Floating badge bounce
  const fcb = document.getElementById('fcBadge');
  if (fcb) {
    fcb.classList.remove('bounce');
    void fcb.offsetWidth;
    fcb.classList.add('bounce');
  }
}

// ═══════════════════════════════════════════════════════════
// 🍞 TOAST NOTIFICATION
// ═══════════════════════════════════════════════════════════
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ═══════════════════════════════════════════════════════════
// 📢 MARQUEE
// ═══════════════════════════════════════════════════════════
const mi = ['🌿Natural & Fresh', '🚚 All India Delivery', '💬 Order via WhatsApp', '💯 Quality Checked'];
document.getElementById('mtrack').innerHTML = [...mi, ...mi, ...mi, ...mi].map(t => `<span class="mitem">${t}<span class="msep"></span></span>`).join('');

// ═══════════════════════════════════════════════════════════
// ⭐ REVIEWS
// ═══════════════════════════════════════════════════════════
const rv = [
  { s: '★★★★★', t: '"Pure honey — I\'ll never buy store-bought again."', n: 'Priya S.', l: 'Vijayawada', ini: 'PS', clr: '#C4546A' },
  { s: '★★★★★', t: '"The cold press oil is absolutely life-changing."', n: 'Ravi K.', l: 'Hyderabad', ini: 'RK', clr: '#2A8FA8' },
  { s: '★★★★★', t: '"Gift combos are so beautifully packed."', n: 'Anitha R.', l: 'Guntur', ini: 'AR', clr: '#5A9E6A' },
  { s: '★★★★★', t: '"Best dry fruits I\'ve had. Freshness unmatched."', n: 'Suresh M.', l: 'Vijayawada', ini: 'SM', clr: '#D4820A' },
  { s: '★★★★★', t: '"Roasted cashews are dangerously addictive!"', n: 'Lakshmi T.', l: 'Tenali', ini: 'LT', clr: '#9060D0' },
];
document.getElementById('rtrack').innerHTML = [...rv, ...rv].map(r => `<div class="ritem"><div class="rstars">${r.s}</div><div class="rtext">${r.t}</div><div class="rfoot"><div class="ravatar" style="background:${r.clr}">${r.ini}</div><div><div class="rname">${r.n}</div><div class="rloc">${r.l} · <span class="rverified">✓ Verified</span></div></div></div></div>`).join('');

// ═══════════════════════════════════════════════════════════
// 👁️ SCROLL REVEAL
// ═══════════════════════════════════════════════════════════
const ro = new IntersectionObserver(entries => {
  entries.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('visible'), i * 120); ro.unobserve(e.target); } });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

// ═══════════════════════════════════════════════════════════
// 📌 NAVBAR SCROLL
// ═══════════════════════════════════════════════════════════
window.addEventListener('scroll', () => document.getElementById('nav').classList.toggle('scrolled', scrollY > 60));

// ═══════════════════════════════════════════════════════════
// ☰ HAMBURGER MENU
// ═══════════════════════════════════════════════════════════
function toggleMobMenu() {
  const m = document.getElementById('mobMenu');
  const h = document.getElementById('hamburger');
  m.classList.toggle('open');
  h.classList.toggle('active');
  document.body.style.overflow = m.classList.contains('open') ? 'hidden' : '';
}

// ═══════════════════════════════════════════════════════════
// 🎨 ANIMATION KEYFRAMES & GALLERY CSS
// ═══════════════════════════════════════════════════════════
const s = document.createElement('style');
s.textContent = `
  @keyframes bpop{0%{transform:scale(1)}30%{transform:scale(1.8)}60%{transform:scale(0.85)}80%{transform:scale(1.15)}100%{transform:scale(1)}}
  .product-gallery { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; -ms-overflow-style: none; width: 100%; height: 100%; border-radius: inherit; }
  .product-gallery::-webkit-scrollbar { display: none; }
  .pg-img { flex: 0 0 100%; scroll-snap-align: start; width: 100%; height: 100%; object-fit: cover; }
  @keyframes swipeHint { 0%, 100% { transform: translateX(0); } 15% { transform: translateX(-15px); } 30% { transform: translateX(5px); } 45% { transform: translateX(-5px); } 60% { transform: translateX(0); } }
  .swipe-hint { animation: swipeHint 2.5s ease-in-out 1; animation-delay: 2s; }
`;
document.head.appendChild(s);

// ═══════════════════════════════════════════════════════════
// 🚀 INIT — Fetch API then render, observe
// ═══════════════════════════════════════════════════════════
fetchAndMergeProducts().then(() => {
  setTimeout(() => document.querySelectorAll('.reveal').forEach(el => ro.observe(el)), 100);
});

// ═══════════════════════════════════════════════════════════
// 🎭 LOGO ANIMATION (preserved exactly as-is)
// ═══════════════════════════════════════════════════════════
const SC = 220 / 126;
const TARGETS = [
  { x: (63 - 63) * SC, y: (37.5 - 63) * SC },
  { x: (88.4 - 63) * SC, y: (50.3 - 63) * SC },
  { x: (88.4 - 63) * SC, y: (75.7 - 63) * SC },
  { x: (63 - 63) * SC, y: (88.5 - 63) * SC },
  { x: (37.6 - 63) * SC, y: (75.7 - 63) * SC },
  { x: (37.6 - 63) * SC, y: (50.3 - 63) * SC },
];
const ORBIT_R = 130;
const ORBIT_MS = 900;
const FLY_MS = 2400;
const T_ANGLE = TARGETS.map(t => Math.atan2(t.y, t.x));
const T_RADII = TARGETS.map(t => Math.sqrt(t.x * t.x + t.y * t.y));
const SWEEP = 0.32;
const BEHIND = 0.45;
const START = T_ANGLE.map(a => a - SWEEP - BEHIND);
const SPD = SWEEP / ORBIT_MS;
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
const logoEls = [0, 1, 2, 3, 4, 5].map(i => document.getElementById('e' + i));
let logoState = 'ORBIT', logoT0 = null;
function logoTick(ts) {
  if (!logoT0) logoT0 = ts;
  const e = ts - logoT0;
  if (logoState === 'ORBIT') {
    logoEls.forEach((el, i) => {
      if (!el) return;
      const a = START[i] + SPD * e;
      el.style.opacity = Math.min(e / 300, 1).toFixed(2);
      el.style.transform = `translate(${(Math.cos(a) * ORBIT_R).toFixed(1)}px,${(Math.sin(a) * ORBIT_R).toFixed(1)}px)`;
    });
    if (e >= ORBIT_MS) { logoState = 'FLY_IN'; logoT0 = ts; }
    requestAnimationFrame(logoTick);
  } else if (logoState === 'FLY_IN') {
    const t = Math.min(e / FLY_MS, 1);
    const et = ease(t);
    logoEls.forEach((el, i) => {
      if (!el) return;
      const a = (T_ANGLE[i] - BEHIND) + BEHIND * et;
      const r = ORBIT_R + (T_RADII[i] - ORBIT_R) * et;
      el.style.transform = `translate(${(Math.cos(a) * r).toFixed(1)}px,${(Math.sin(a) * r).toFixed(1)}px)`;
    });
    if (t >= 1) { logoState = 'SEATED'; logoT0 = ts; }
    requestAnimationFrame(logoTick);
  } else if (logoState === 'SEATED') {
    logoEls.forEach((el, i) => {
      if (!el) return;
      const p = 1 + 0.06 * Math.sin(e / 700 + i * 1.05);
      el.style.transform = `translate(${TARGETS[i].x.toFixed(1)}px,${TARGETS[i].y.toFixed(1)}px) scale(${p.toFixed(3)})`;
    });
    requestAnimationFrame(logoTick);
  }
}
setTimeout(() => requestAnimationFrame(logoTick), 800);
