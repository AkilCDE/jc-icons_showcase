/* ==========================================================================
   JC Icons — Dynamic Storefront Script
   Loads products & services from Local SQLite Database (with localStorage fallback)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const store = window.JCIconsStore;
  const productsGrid = document.getElementById('productsGrid');
  const catalogSearchInput = document.getElementById('catalogSearchInput');
  const catalogCategorySelect = document.getElementById('catalogCategorySelect');
  const catalogCount = document.getElementById('catalogCount');
  const catalogFooter = document.getElementById('catalogFooter');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const servicesGrid = document.getElementById('servicesGrid');
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const modal = document.getElementById('detailModal');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const openSupportBtn = document.getElementById('openSupportBtn');
  const toast = document.getElementById('toast');
  const adminAccessWidget = document.getElementById('adminAccessWidget');
  const adminSeal = document.getElementById('adminSeal');
  const adminCodePopover = document.getElementById('adminCodePopover');
  const adminCodeClose = document.getElementById('adminCodeClose');
  const adminCodeForm = document.getElementById('adminCodeForm');
  const adminCodeInput = document.getElementById('adminCodeInput');
  const adminCodeError = document.getElementById('adminCodeError');

  let currentProducts = [];
  let currentServices = [];
  let visibleLimit = 14;
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(`${label} copied: ${text}`))
        .catch(() => showToast(`${label}: ${text}`));
    } else {
      showToast(`${label}: ${text}`);
    }
  }

  function populateCategoryOptions(products) {
    if (!catalogCategorySelect) return;
    const prev = catalogCategorySelect.value || 'ALL';
    const categories = Array.from(
      new Set(products.map((p) => (p.category || 'General').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    catalogCategorySelect.innerHTML =
      `<option value="ALL">All Categories (${products.length})</option>` +
      categories
        .map((cat) => {
          const cnt = products.filter((p) => (p.category || 'General').trim() === cat).length;
          return `<option value="${store.escapeHtml(cat)}">${store.escapeHtml(cat)} (${cnt})</option>`;
        })
        .join('');

    if (prev === 'ALL' || categories.includes(prev)) {
      catalogCategorySelect.value = prev;
    }
  }

  function renderProducts(products) {
    if (!productsGrid || !store) return;
    currentProducts = products;
    populateCategoryOptions(products);
    renderFilteredProducts();
  }

  function renderFilteredProducts() {
    if (!productsGrid || !store) return;
    const query = (catalogSearchInput ? catalogSearchInput.value : '').trim().toLowerCase();
    const selectedCat = catalogCategorySelect ? catalogCategorySelect.value : 'ALL';

    const filtered = currentProducts.filter((p) => {
      const cat = (p.category || 'General').trim();
      if (selectedCat !== 'ALL' && cat !== selectedCat) return false;
      if (!query) return true;
      return (
        String(p.name || '').toLowerCase().includes(query) ||
        cat.toLowerCase().includes(query) ||
        String(p.spec || '').toLowerCase().includes(query) ||
        String(p.sku || '').toLowerCase().includes(query)
      );
    });

    const displayed = filtered.slice(0, visibleLimit);

    if (catalogCount) {
      catalogCount.textContent = filtered.length
        ? `Showing ${displayed.length} of ${filtered.length} products`
        : '0 products found';
    }

    if (catalogFooter && loadMoreBtn) {
      const remaining = filtered.length - displayed.length;
      catalogFooter.hidden = remaining <= 0;
      if (remaining > 0) {
        loadMoreBtn.textContent = `Load More Products (${remaining} more)`;
      }
    }

    if (!displayed.length) {
      productsGrid.innerHTML =
        '<p style="color:#4c574f;font-weight:600;padding:18px 0;">No matching products found. Try a different search or category.</p>';
      return;
    }

    productsGrid.innerHTML = displayed
      .map((product) => {
        const imgSrc = product.image || store.DEFAULT_PRODUCT_PLACEHOLDER;
        const specLine = product.spec || product.category || 'Quality Tech Product';
        return `
          <div class="product-item">
            <article class="product-card" data-product-id="${store.escapeHtml(product.id)}">
              <div class="product-image-wrap">
                <img src="${store.escapeHtml(imgSrc)}" alt="${store.escapeHtml(product.name)}" loading="lazy" />
              </div>
              <div class="product-info">
                <h3 class="product-name">${store.escapeHtml(product.name)}</h3>
                <p class="product-price">${store.escapeHtml(store.formatPrice(product.price))}</p>
                <p class="product-spec">${store.escapeHtml(specLine)}</p>
              </div>
            </article>
            <button type="button" class="btn-details" data-product-id="${store.escapeHtml(product.id)}">View Details</button>
          </div>
        `;
      })
      .join('');
  }

  if (catalogSearchInput) {
    catalogSearchInput.addEventListener('input', () => {
      visibleLimit = 21;
      renderFilteredProducts();
    });
  }

  if (catalogCategorySelect) {
    catalogCategorySelect.addEventListener('change', () => {
      visibleLimit = 21;
      renderFilteredProducts();
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleLimit += 21;
      renderFilteredProducts();
    });
  }

  function renderServices(services) {
    if (!servicesGrid || !store) return;
    currentServices = services;

    if (!services.length) {
      servicesGrid.innerHTML =
        '<p style="color:#a6b2a8;font-weight:600;padding:18px 0;">No services available right now. Please check back soon.</p>';
      return;
    }

    servicesGrid.innerHTML = services
      .map((service) => {
        const iconSvg = store.getServiceIconSvg(service.icon);
        return `
          <article class="service-card" tabindex="0" role="button" data-service-id="${store.escapeHtml(service.id)}">
            <div class="service-top">
              <span class="service-icon" aria-hidden="true">${iconSvg}</span>
              <h3>${store.escapeHtml(service.name)}</h3>
            </div>
            <p>${store.escapeHtml(service.description)}</p>
          </article>
        `;
      })
      .join('');
  }

  async function refreshCatalog() {
    if (!store) return;
    const [products, services] = await Promise.all([
      store.fetchProducts(),
      store.fetchServices()
    ]);
    renderProducts(products);
    renderServices(services);
  }

  // Connect to local SQLite DB (or fallback gracefully to localStorage)
  if (store) {
    await store.init();
    await refreshCatalog();
  }

  // Live cross-tab sync when Admin Panel saves changes
  window.addEventListener('storage', (event) => {
    if (!store) return;
    if (
      event.key === store.STORAGE_KEYS.PRODUCTS ||
      event.key === store.STORAGE_KEYS.SERVICES
    ) {
      refreshCatalog();
    }
  });

  // Mobile Menu Toggle
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Active Nav Link on Scroll
  const sections = ['home', 'products', 'services', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

    let currentId = 'home';
    if (atBottom) {
      currentId = 'contact';
    } else {
      for (const section of sections) {
        if (scrollPos >= section.offsetTop) {
          currentId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === currentId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // Modal Helpers
  function openModal(html) {
    modalBody.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();

    modalBody.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copy, btn.dataset.copyLabel || 'Contact');
      });
    });
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  // Floating Bottom-Right Square Seal ("Admin Access Only")
  function openAdminCodePopover() {
    if (!adminCodePopover || !adminSeal) return;
    adminCodePopover.hidden = false;
    adminSeal.setAttribute('aria-expanded', 'true');
    adminCodeError.hidden = true;
    adminCodeInput.value = '';
    adminCodeInput.focus();
  }

  function closeAdminCodePopover() {
    if (!adminCodePopover || !adminSeal) return;
    adminCodePopover.hidden = true;
    adminSeal.setAttribute('aria-expanded', 'false');
    adminCodeError.hidden = true;
    adminCodeInput.value = '';
  }

  if (adminSeal && adminCodePopover && adminCodeForm) {
    adminSeal.addEventListener('click', () => {
      if (adminCodePopover.hidden) {
        openAdminCodePopover();
      } else {
        closeAdminCodePopover();
      }
    });

    adminSeal.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (adminCodePopover.hidden) {
          openAdminCodePopover();
        } else {
          closeAdminCodePopover();
        }
      }
    });

    adminCodeClose.addEventListener('click', closeAdminCodePopover);

    document.addEventListener('click', (event) => {
      if (
        !adminCodePopover.hidden &&
        adminAccessWidget &&
        !adminAccessWidget.contains(event.target)
      ) {
        closeAdminCodePopover();
      }
    });

    adminCodeForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const entered = adminCodeInput.value.trim();
      const valid = await store.verifyAdminAccessCode(entered);

      if (valid) {
        adminCodeError.hidden = true;
        showToast('Access code confirmed. Opening Admin Login...');
        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 350);
      } else {
        adminCodeError.textContent = 'Incorrect access code. Please try again.';
        adminCodeError.hidden = false;
        adminCodePopover.classList.remove('shake');
        void adminCodePopover.offsetWidth;
        adminCodePopover.classList.add('shake');
        adminCodeInput.select();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!modal.hidden) {
        closeModal();
        return;
      }
      if (adminCodePopover && !adminCodePopover.hidden) {
        closeAdminCodePopover();
        return;
      }
    }

    // Secret keyboard shortcut to open Admin Login page: Ctrl + Alt + A (or Alt + Shift + A)
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const key = event.key.toLowerCase();
    const isAdminShortcut =
      (event.ctrlKey && event.altKey && key === 'a') ||
      (event.altKey && event.shiftKey && key === 'a');

    if (isAdminShortcut) {
      event.preventDefault();
      window.location.href = 'admin.html';
    }
  });

  // Product Details Modal
  function openProductModal(productId) {
    const product = currentProducts.find((p) => p.id === productId);
    if (!product) return;

    const specsList =
      Array.isArray(product.specs) && product.specs.length
        ? product.specs
        : [
            product.spec || 'Genuine quality tech item',
            `Category: ${product.category || 'General'}`,
            `Availability: ${Number(product.stock ?? 0) > 0 ? `${product.stock} in stock` : 'Available by order'}`,
            'Backed by JC Icons Sales & Support'
          ];

    const specsHtml = specsList.map((item) => `<li>${store.escapeHtml(item)}</li>`).join('');
    const imgSrc = product.image || store.DEFAULT_PRODUCT_PLACEHOLDER;

    openModal(`
      <span class="modal-badge">${store.escapeHtml(product.category || 'Product')}</span>
      <div class="modal-product-preview">
        <img src="${store.escapeHtml(imgSrc)}" alt="${store.escapeHtml(product.name)}" />
      </div>
      <h2 class="modal-title" id="modalTitle">${store.escapeHtml(product.name)}</h2>
      <p class="modal-price">${store.escapeHtml(store.formatPrice(product.price))}</p>
      <p class="modal-desc">${store.escapeHtml(product.description || product.spec || 'Quality product offered by JC Icons.')}</p>
      <ul class="modal-specs">${specsHtml}</ul>
      <div class="modal-actions">
        <a href="tel:+639123456789" class="btn btn-primary">Call to Inquire</a>
        <a href="https://facebook.com/jcicons2026" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Message on Facebook</a>
      </div>
      <p class="modal-note">Browse-Only Catalog &bull; Contact JC Icons for stock availability &amp; orders</p>
    `);
  }

  // Service Details Modal
  function openServiceModal(serviceId) {
    const service = currentServices.find((s) => s.id === serviceId);
    if (!service) return;

    const includes =
      Array.isArray(service.includes) && service.includes.length
        ? service.includes
        : [
            'Professional assessment by JC Icons technicians',
            'Transparent pricing before work begins',
            'Fast turnaround and quality assurance'
          ];

    const listHtml = includes.map((item) => `<li>${store.escapeHtml(item)}</li>`).join('');
    const priceLine =
      service.price !== undefined && service.price !== ''
        ? `<p class="modal-price">Starting at ${store.escapeHtml(store.formatPrice(service.price))}</p>`
        : '';

    openModal(`
      <span class="modal-badge">IT Service</span>
      <h2 class="modal-title" id="modalTitle">${store.escapeHtml(service.name)}</h2>
      ${priceLine}
      <p class="modal-desc">${store.escapeHtml(service.description)}</p>
      <ul class="modal-specs">${listHtml}</ul>
      <div class="modal-actions">
        <a href="tel:+639123456789" class="btn btn-primary">Call +63 912 345 6789</a>
        <a href="mailto:support@jcicons.com?subject=${encodeURIComponent('Service Inquiry: ' + service.name)}" class="btn btn-outline">Email Support</a>
      </div>
      <p class="modal-note">Available for Metro Manila &amp; Online Support &bull; Facebook: JC Icons 2026</p>
    `);
  }

  // Support Modal (Get Support CTA)
  function openSupportModal() {
    openModal(`
      <span class="modal-badge">JC Icons Support</span>
      <h2 class="modal-title" id="modalTitle">How Can We Help You?</h2>
      <p class="modal-desc">
        Need product pricing, a computer repair quote, or home/office networking assistance? Reach out to JC Icons directly:
      </p>
      <ul class="modal-specs">
        <li>Mobile: +63 912 345 6789</li>
        <li>Email: support@jcicons.com</li>
        <li>Facebook Page: JC Icons 2026 (@jcicons2026)</li>
        <li>Service Area: Metro Manila &amp; Online Assistance</li>
      </ul>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary" data-copy="+63 912 345 6789" data-copy-label="Mobile number">Copy Mobile #</button>
        <button type="button" class="btn btn-outline" data-copy="support@jcicons.com" data-copy-label="Email">Copy Email</button>
      </div>
      <p class="modal-note">Or visit our Facebook page: <strong>JC Icons 2026</strong></p>
    `);
  }

  if (productsGrid) {
    productsGrid.addEventListener('click', (event) => {
      const target = event.target.closest('[data-product-id]');
      if (target) openProductModal(target.dataset.productId);
    });
  }

  if (servicesGrid) {
    servicesGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-service-id]');
      if (card) openServiceModal(card.dataset.serviceId);
    });
    servicesGrid.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const card = event.target.closest('[data-service-id]');
        if (card) {
          event.preventDefault();
          openServiceModal(card.dataset.serviceId);
        }
      }
    });
  }

  openSupportBtn.addEventListener('click', () => {
    primaryNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    openSupportModal();
  });
});
