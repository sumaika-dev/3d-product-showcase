// ==================== SCROLL PROGRESS ====================
const scrollProgress = document.getElementById('scrollProgress');
function updateScrollProgress() {
  const h = document.documentElement;
  const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
  if (scrollProgress) scrollProgress.style.width = `${scrolled || 0}%`;
}
window.addEventListener('scroll', updateScrollProgress);
updateScrollProgress();

// ==================== NAVIGATION & MOBILE DRAWER ====================
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelectorAll('.nav-link');
const hamburger = document.getElementById('hamburgerBtn');
const navLinksContainer = document.querySelector('.nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinksContainer.classList.toggle('active');
  });
}

window.addEventListener('scroll', () => {
  let current = '';
  document.querySelectorAll('section[id]').forEach((section) => {
    if (window.scrollY >= section.offsetTop - 180) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href').slice(1) === current);
  });
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#' && document.querySelector(href)) {
      e.preventDefault();
      navLinksContainer.classList.remove('active');
      document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ==================== THEME TOGGLE ====================
const themeToggle = document.getElementById('themeToggle');
const rootHtml = document.documentElement;
const savedTheme = localStorage.getItem('aura-theme');
if (savedTheme) rootHtml.setAttribute('data-theme', savedTheme);

function currentTheme() { return rootHtml.getAttribute('data-theme') || 'dark'; }

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    rootHtml.setAttribute('data-theme', next);
    localStorage.setItem('aura-theme', next);
  });
}

// ==================== DIAL BEZEL (frequency scale) ====================
const bezel = document.querySelector('.dial-bezel');
if (bezel) {
  const cx = 200, cy = 200, rOuter = 195, rInner = 182, rLabel = 165;
  const freqPoints = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const totalTicks = 60;
  let svg = `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" class="tick" />`;

  for (let i = 0; i < totalTicks; i++) {
    const angle = (i / totalTicks) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 6 === 0;
    const rStart = isMajor ? rInner - 12 : rInner - 5;
    const x1 = cx + rStart * Math.cos(angle);
    const y1 = cy + rStart * Math.sin(angle);
    const x2 = cx + rOuter * Math.cos(angle);
    const y2 = cy + rOuter * Math.sin(angle);
    svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${isMajor ? 'tick-major' : 'tick'}" />`;
  }

  freqPoints.forEach((freq, i) => {
    const angle = (i / freqPoints.length) * Math.PI * 2 - Math.PI / 2;
    const x = cx + rLabel * Math.cos(angle);
    const y = cy + rLabel * Math.sin(angle);
    const label = freq >= 1000 ? `${freq / 1000}k` : `${freq}`;
    svg += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle">${label}</text>`;
  });

  bezel.innerHTML = svg;
}

// ==================== PRODUCT COLOR SYNC (hero dial + builder) ====================
const heroColorOptions = document.querySelectorAll('.hero-product .color-option');
const builderColorChips = document.querySelectorAll('#builderColors .chip');
const builderColorLabel = document.getElementById('builderColorLabel');
const productImage = document.getElementById('productImage');

let activeColorName = 'Cyber Black';
let activeColorHex = '#17130f';


const PRODUCT_IMAGES = {
  'Cyber Black': 'assets/images/aura-cyber-black.png',
  'Lunar Silver': 'assets/images/aura-cyber-black.png',
  'Signal Amber': null,
  'Sage Signal': null,
};

function headphoneGraphic(hex) {
  const accent = '#e0a458';
  const cushion = '#0c0a08';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <path d="M42 108 A58 58 0 0 1 158 108" fill="none" stroke="${hex}" stroke-width="15" stroke-linecap="round"/>
      <rect x="34" y="98" width="16" height="46" rx="8" fill="${hex}"/>
      <rect x="150" y="98" width="16" height="46" rx="8" fill="${hex}"/>
      <circle cx="42" cy="140" r="28" fill="${hex}"/>
      <circle cx="158" cy="140" r="28" fill="${hex}"/>
      <circle cx="42" cy="140" r="28" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="158" cy="140" r="28" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="42" cy="140" r="16" fill="${cushion}"/>
      <circle cx="158" cy="140" r="16" fill="${cushion}"/>
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function updateProductImage(name, hex) {
  if (!productImage) return;
  const nextSrc = PRODUCT_IMAGES[name] || headphoneGraphic(hex);

  productImage.classList.remove('loaded');
  const swap = () => {
    productImage.onerror = () => { productImage.src = headphoneGraphic(hex); };
    productImage.onload = () => productImage.classList.add('loaded');
    productImage.alt = `AURA Pro headphones in ${name}`;
    productImage.src = nextSrc;
  };
  // Small delay so the fade-out is visible before the new image swaps in
  setTimeout(swap, 120);
}

function setActiveColor(name, hex) {
  activeColorName = name;
  activeColorHex = hex;

  heroColorOptions.forEach((o) => o.classList.toggle('active', o.dataset.color === name));
  builderColorChips.forEach((c) => c.classList.toggle('active', c.dataset.color === name));
  if (builderColorLabel) builderColorLabel.textContent = name;

  updateProductImage(name, hex);
  if (window.__auraSetColor) window.__auraSetColor(hex);
  recalcBuilderTotal();
}

// Set the initial image for the default active color on page load
updateProductImage(activeColorName, activeColorHex);

heroColorOptions.forEach((option) => {
  option.addEventListener('click', () => setActiveColor(option.dataset.color, option.dataset.hex));
});
builderColorChips.forEach((chip) => {
  chip.addEventListener('click', () => setActiveColor(chip.dataset.color, chip.dataset.hex));
});

// ==================== BUILD YOUR ORDER ====================
const UNIT_PRICE = 299;
let selectedCase = { name: 'Sleeve', price: 0 };
let qty = 1;

const caseChips = document.querySelectorAll('#builderCase .chip');
const qtyValueEl = document.getElementById('qtyValue');
const builderTotalEl = document.getElementById('builderTotal');

caseChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    caseChips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    selectedCase = { name: chip.dataset.case, price: Number(chip.dataset.price) };
    recalcBuilderTotal();
  });
});

document.getElementById('qtyMinus')?.addEventListener('click', () => {
  qty = Math.max(1, qty - 1);
  if (qtyValueEl) qtyValueEl.textContent = qty;
  recalcBuilderTotal();
});
document.getElementById('qtyPlus')?.addEventListener('click', () => {
  qty = Math.min(10, qty + 1);
  if (qtyValueEl) qtyValueEl.textContent = qty;
  recalcBuilderTotal();
});

function recalcBuilderTotal() {
  const total = (UNIT_PRICE + selectedCase.price) * qty;
  if (builderTotalEl) builderTotalEl.textContent = `$${total.toLocaleString()}`;
}
recalcBuilderTotal();

// ==================== CART ====================
let cart = [];

const cartToggle = document.getElementById('cartToggle');
const cartClose = document.getElementById('cartCloseBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEl = document.getElementById('cartCount');

function openCart() { cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); }
function closeCart() { cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); }

cartToggle?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

function renderCart() {
  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty. Configure a pair above.</p>';
  } else {
    cartItemsEl.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-item-swatch" style="background:${item.hex}"></div>
        <div class="cart-item-info">
          <h4>${item.color} · ${item.caseName}</h4>
          <span>Qty ${item.qty} · $${item.unitPrice} each</span>
        </div>
        <div class="cart-item-price">$${(item.unitPrice * item.qty).toLocaleString()}</div>
        <button class="cart-item-remove" data-idx="${idx}" aria-label="Remove item">✕</button>
      </div>
    `).join('');
  }

  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  if (cartTotalEl) cartTotalEl.textContent = `$${total.toLocaleString()}`;

  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  if (cartCountEl) {
    cartCountEl.textContent = count;
    cartCountEl.hidden = count === 0;
  }

  cartItemsEl.querySelectorAll('.cart-item-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      cart.splice(Number(btn.dataset.idx), 1);
      renderCart();
    });
  });
}
renderCart();

document.getElementById('addToCartBtn')?.addEventListener('click', () => {
  cart.push({
    color: activeColorName,
    hex: activeColorHex,
    caseName: selectedCase.name,
    unitPrice: UNIT_PRICE + selectedCase.price,
    qty,
  });
  renderCart();
  openCart();
  showToast(`Added ${qty} × ${activeColorName} to cart`);
});

document.getElementById('checkoutBtn')?.addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Your cart is empty');
    return;
  }
  showToast('This is a demo — no payment was charged');
});

// ==================== TOASTS ====================
const toastStack = document.getElementById('toastStack');
function showToast(message) {
  if (!toastStack) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toastStack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('leaving');
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

// ==================== ANIMATED STAT COUNTERS ====================
const statEls = document.querySelectorAll('[data-count]');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = Number(el.dataset.decimal || 0);
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = `${value.toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    statObserver.unobserve(el);
  });
}, { threshold: 0.5 });
statEls.forEach((el) => statObserver.observe(el));

// ==================== SCROLL REVEAL ====================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.feature-card, .testimonial-card, .pricing-card, .spec-column, .gallery-card, .reveal').forEach((el) => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ==================== COUNTDOWN TIMER ====================
const countdownEl = document.getElementById('countdownTimer');
if (countdownEl) {
  const deadline = new Date(countdownEl.dataset.deadline).getTime();
  const dEl = document.getElementById('cdDays');
  const hEl = document.getElementById('cdHours');
  const mEl = document.getElementById('cdMins');
  const sEl = document.getElementById('cdSecs');

  function pad(n) { return String(n).padStart(2, '0'); }

  function tickCountdown() {
    const diff = Math.max(0, deadline - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    if (dEl) dEl.textContent = pad(days);
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(mins);
    if (sEl) sEl.textContent = pad(secs);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);
}

// ==================== FAQ ACCORDION ====================
document.querySelectorAll('.faq-item').forEach((item) => {
  const question = item.querySelector('.faq-question');
  question.addEventListener('click', () => {
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach((openItem) => openItem.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// ==================== GALLERY LIGHTBOX ====================
const lightbox = document.getElementById('lightbox');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDesc = document.getElementById('lightboxDesc');
const lightboxIcon = document.getElementById('lightboxIcon');

document.querySelectorAll('.gallery-card').forEach((card) => {
  card.addEventListener('click', () => {
    lightboxTitle.textContent = card.dataset.title;
    lightboxDesc.textContent = card.dataset.desc;
    lightboxIcon.textContent = card.querySelector('.gallery-thumb').textContent;
    lightbox.classList.add('open');
  });
});

document.getElementById('lightboxClose')?.addEventListener('click', () => lightbox.classList.remove('open'));
lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('open'); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') lightbox?.classList.remove('open'); });

// ==================== HTML5 CANVAS AUDIO WAVEFORM VISUALIZER ====================
const canvas = document.getElementById('audioCanvas');
const toggleAudioBtn = document.getElementById('toggleAudioBtn');

if (canvas) {
  const ctx = canvas.getContext('2d');
  let isPlaying = false;
  let step = 0;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const styles = getComputedStyle(document.documentElement);

  function drawVisualizer() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barCount = 45;
    const barWidth = (canvas.width / barCount) - 4;
    let x = 0;

    for (let i = 0; i < barCount; i++) {
      let barHeight;
      if (isPlaying) {
        barHeight = Math.sin(step + i * 0.3) * 35 + Math.random() * 45 + 25;
      } else {
        barHeight = Math.random() * 8 + 4;
      }

      const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
      gradient.addColorStop(0, 'rgba(224, 164, 88, 0.85)');
      gradient.addColorStop(1, 'rgba(127, 168, 140, 0.95)');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 4;
    }

    if (isPlaying) step += 0.12;
    requestAnimationFrame(drawVisualizer);
  }
  drawVisualizer();

  if (toggleAudioBtn) {
    toggleAudioBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      toggleAudioBtn.textContent = isPlaying ? '⏸ Pause Demo' : '▶ Play Demo';
    });
  }
}

document.getElementById('watchDemoBtn')?.addEventListener('click', () => {
  document.querySelector('.visualizer-section')?.scrollIntoView({ behavior: 'smooth' });
});

// ==================== NEWSLETTER ====================
document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('Subscribed — welcome to AURA Pro');
  e.target.reset();
});
