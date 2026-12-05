/* ==========================================================================
   JC Icons — Admin Panel Controller
   Persists Products, Services & Uploads into local SQLite DB (database/jcicons.db)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const store = window.JCIconsStore;
  if (!store) return;

  // Auth Elements
  const loginScreen = document.getElementById('loginScreen');
  const adminApp = document.getElementById('adminApp');
  const loginForm = document.getElementById('loginForm');
  const loginUsername = document.getElementById('loginUsername');
  const loginPassword = document.getElementById('loginPassword');
  const loginError = document.getElementById('loginError');
  const autofillBtn = document.getElementById('autofillBtn');

  // Navigation & Topbar Elements
  const mobileSidebarBtn = document.getElementById('mobileSidebarBtn');
  const adminSidebar = document.getElementById('adminSidebar');
  const sidebarTabBtns = document.querySelectorAll('.sidebar-link[data-tab]');
  const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
  const profileMenuBtn = document.getElementById('profileMenuBtn');
  const profileDropdown = document.getElementById('profileDropdown');
  const dropdownLogoutBtn = document.getElementById('dropdownLogoutBtn');
  const dropdownResetBtn = document.getElementById('dropdownResetBtn');
  const resetDataBtn = document.getElementById('resetDataBtn');
  const notifBtn = document.getElementById('notifBtn');
  const syncPill = document.querySelector('.sync-pill');

  // View Sections & KPI
  const pageTitle = document.getElementById('pageTitle');
  const pageSubtitle = document.getElementById('pageSubtitle');
  const statsSection = document.getElementById('statsSection');
  const productsSection = document.getElementById('productsSection');
  const servicesSection = document.getElementById('servicesSection');
  const totalProductsCount = document.getElementById('totalProductsCount');
  const totalServicesCount = document.getElementById('totalServicesCount');
  const productsTrendText = document.getElementById('productsTrendText');
  const servicesTrendText = document.getElementById('servicesTrendText');

  // Product Form & Table Elements
  const toggleProductFormBtn = document.getElementById('toggleProductFormBtn');
  const productFormCard = document.getElementById('productFormCard');
  const productFormTitle = document.getElementById('productFormTitle');
  const cancelProductEditBtn = document.getElementById('cancelProductEditBtn');
  const productForm = document.getElementById('productForm');
  const productEditId = document.getElementById('productEditId');
  const productNameInput = document.getElementById('productNameInput');
  const productPriceInput = document.getElementById('productPriceInput');
  const productCategoryInput = document.getElementById('productCategoryInput');
  const productSpecInput = document.getElementById('productSpecInput');
  const productStockInput = document.getElementById('productStockInput');
  const productImageInput = document.getElementById('productImageInput');
  const imagePreviewThumb = document.getElementById('imagePreviewThumb');
  const uploadIcon = document.getElementById('uploadIcon');
  const uploadLabelText = document.getElementById('uploadLabelText');
  const productSubmitBtn = document.getElementById('productSubmitBtn');
  const productsTableBody = document.getElementById('productsTableBody');

  // Service Form & Table Elements
  const toggleServiceFormBtn = document.getElementById('toggleServiceFormBtn');
  const serviceFormCard = document.getElementById('serviceFormCard');
  const serviceFormTitle = document.getElementById('serviceFormTitle');
  const cancelServiceEditBtn = document.getElementById('cancelServiceEditBtn');
  const serviceForm = document.getElementById('serviceForm');
  const serviceEditId = document.getElementById('serviceEditId');
  const serviceNameInput = document.getElementById('serviceNameInput');
  const servicePriceInput = document.getElementById('servicePriceInput');
  const serviceIconSelect = document.getElementById('serviceIconSelect');
  const serviceDescInput = document.getElementById('serviceDescInput');
  const serviceSubmitBtn = document.getElementById('serviceSubmitBtn');
  const servicesTableBody = document.getElementById('servicesTableBody');

  const adminToast = document.getElementById('adminToast');

  let currentProducts = [];
  let currentServices = [];
  let pendingImageDataUrl = '';
  let toastTimer = null;

  function showToast(message) {
    adminToast.textContent = message;
    adminToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      adminToast.classList.remove('show');
    }, 2800);
  }

  function updateDatabaseBadge() {
    if (!syncPill) return;
    if (store.isDatabaseConnected()) {
      syncPill.innerHTML = `<span class="sync-dot"></span>SQLite DB Connected (${store.escapeHtml(store.getDatabaseFileLabel())})`;
    } else {
      syncPill.innerHTML =
        '<span class="sync-dot"></span>Browser Storage Mode (Start server.js for SQLite DB)';
    }
  }

  /* ------------------------------------------------------------------------
     Authentication
     ------------------------------------------------------------------------ */
  async function setAuthenticated(loggedIn) {
    if (loggedIn) {
      loginScreen.hidden = true;
      adminApp.hidden = false;
      updateDatabaseBadge();
      await renderAll();
    } else {
      adminApp.hidden = true;
      loginScreen.hidden = false;
      loginForm.reset();
      loginError.hidden = true;
    }
  }

  autofillBtn.addEventListener('click', () => {
    loginUsername.value = store.ADMIN_CREDENTIALS.username;
    loginPassword.value = store.ADMIN_CREDENTIALS.password;
    loginError.hidden = true;
    loginUsername.focus();
  });

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const user = loginUsername.value.trim();
    const pass = loginPassword.value;

    try {
      await store.loginAdmin(user, pass);
      loginError.hidden = true;
      await setAuthenticated(true);
      showToast(
        store.isDatabaseConnected()
          ? 'Logged in! All changes save directly to database/jcicons.db.'
          : 'Welcome back, Admin! Changes sync automatically.'
      );
    } catch (err) {
      loginError.textContent = err.message || 'Invalid username or password.';
      loginError.hidden = false;
    }
  });

  async function handleLogout() {
    profileDropdown.hidden = true;
    adminSidebar.classList.remove('open');
    await store.logoutAdmin();
    await setAuthenticated(false);
  }

  sidebarLogoutBtn.addEventListener('click', handleLogout);
  dropdownLogoutBtn.addEventListener('click', handleLogout);

  /* ------------------------------------------------------------------------
     Sidebar Navigation & Topbar Menus
     ------------------------------------------------------------------------ */
  function switchTab(tab) {
    sidebarTabBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'dashboard') {
      pageTitle.textContent = 'Admin Dashboard';
      pageSubtitle.textContent = 'Welcome back, manage your products and services efficiently';
      statsSection.hidden = false;
      productsSection.hidden = false;
      servicesSection.hidden = false;
    } else if (tab === 'products') {
      pageTitle.textContent = 'Manage Products';
      pageSubtitle.textContent = 'Add, edit, or remove products stored in your local database';
      statsSection.hidden = true;
      productsSection.hidden = false;
      servicesSection.hidden = true;
    } else if (tab === 'services') {
      pageTitle.textContent = 'Manage Services';
      pageSubtitle.textContent = 'Manage IT services stored in your local database';
      statsSection.hidden = true;
      productsSection.hidden = true;
      servicesSection.hidden = false;
      serviceFormCard.hidden = false;
    }

    adminSidebar.classList.remove('open');
  }

  sidebarTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  mobileSidebarBtn.addEventListener('click', () => {
    adminSidebar.classList.toggle('open');
  });

  profileMenuBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const nextHidden = !profileDropdown.hidden;
    profileDropdown.hidden = nextHidden;
    profileMenuBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  document.addEventListener('click', (event) => {
    if (!profileDropdown.hidden && !event.target.closest('.admin-profile-wrap')) {
      profileDropdown.hidden = true;
      profileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  notifBtn.addEventListener('click', () => {
    const modeLabel = store.isDatabaseConnected()
      ? `SQLite (${store.getDatabaseFileLabel()})`
      : 'Local Browser Storage';
    showToast(
      `${modeLabel}: ${currentProducts.length} products & ${currentServices.length} services stored.`
    );
  });

  async function handleResetCatalog() {
    profileDropdown.hidden = true;
    const confirmed = window.confirm(
      'Reset all products and services in the database back to the default JC Icons catalog?'
    );
    if (!confirmed) return;

    try {
      await store.resetAllAsync();
      resetProductForm();
      resetServiceForm(true);
      await renderAll();
      showToast('Database reset to default JC Icons products & services.');
    } catch (err) {
      showToast(err.message || 'Failed to reset catalog.');
    }
  }

  resetDataBtn.addEventListener('click', handleResetCatalog);
  dropdownResetBtn.addEventListener('click', handleResetCatalog);

  /* ------------------------------------------------------------------------
     Image Upload Helper
     ------------------------------------------------------------------------ */
  function setImagePreview(src, label) {
    if (src) {
      imagePreviewThumb.src = src;
      imagePreviewThumb.hidden = false;
      uploadIcon.hidden = true;
      uploadLabelText.textContent = label || 'Image ready';
    } else {
      imagePreviewThumb.src = '';
      imagePreviewThumb.hidden = true;
      uploadIcon.hidden = false;
      uploadLabelText.textContent = 'Click to upload image';
    }
  }

  productImageInput.addEventListener('change', () => {
    const file = productImageInput.files && productImageInput.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Please choose an image smaller than 5MB.');
      productImageInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        pendingImageDataUrl = canvas.toDataURL('image/jpeg', 0.86);
        setImagePreview(pendingImageDataUrl, file.name);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

  /* ------------------------------------------------------------------------
     Products CRUD
     ------------------------------------------------------------------------ */
  function resetProductForm() {
    productForm.reset();
    productEditId.value = '';
    productStockInput.value = '15';
    pendingImageDataUrl = '';
    setImagePreview('', '');
    productFormTitle.textContent = 'Add New Product';
    productSubmitBtn.textContent = 'Add Product';
    cancelProductEditBtn.hidden = true;
  }

  toggleProductFormBtn.addEventListener('click', () => {
    resetProductForm();
    productFormCard.hidden = false;
    productFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    productNameInput.focus();
  });

  cancelProductEditBtn.addEventListener('click', () => {
    resetProductForm();
  });

  productForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = productNameInput.value.trim();
    const price = Number(productPriceInput.value);
    const category = productCategoryInput.value.trim() || 'Tech Product';
    const spec = productSpecInput.value.trim() || category;
    const stock = Math.max(0, parseInt(productStockInput.value, 10) || 0);

    if (!name || !Number.isFinite(price)) {
      showToast('Please enter a valid product name and price.');
      return;
    }

    const editId = productEditId.value;
    productSubmitBtn.disabled = true;

    try {
      if (editId) {
        await store.editProduct(editId, {
          name,
          price,
          category,
          spec,
          stock,
          image: pendingImageDataUrl || undefined
        });
        showToast(`Saved "${name}" to local database!`);
      } else {
        await store.addProduct({
          name,
          price,
          category,
          spec,
          stock,
          image: pendingImageDataUrl || ''
        });
        showToast(`Added "${name}" to local database — now live on website!`);
      }
      resetProductForm();
      await renderAll();
    } catch (err) {
      if (err.status === 401) {
        await setAuthenticated(false);
        showToast('Session expired. Please log in again.');
      } else {
        showToast(err.message || 'Could not save product.');
      }
    } finally {
      productSubmitBtn.disabled = false;
    }
  });

  function startEditProduct(id) {
    const product = currentProducts.find((p) => p.id === id);
    if (!product) return;

    productEditId.value = product.id;
    productNameInput.value = product.name;
    productPriceInput.value = product.price;
    productCategoryInput.value = product.category || '';
    productSpecInput.value = product.spec || '';
    productStockInput.value = product.stock ?? 10;
    pendingImageDataUrl = '';
    setImagePreview(product.image || '', 'Current image (click to replace)');

    productFormTitle.textContent = `Edit Product: ${product.name}`;
    productSubmitBtn.textContent = 'Update Product';
    cancelProductEditBtn.hidden = false;
    productFormCard.hidden = false;
    productFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    productNameInput.focus();
  }

  async function deleteProduct(id) {
    const target = currentProducts.find((p) => p.id === id);
    if (!target) return;
    if (!window.confirm(`Delete product "${target.name}" from the local database?`)) return;

    try {
      await store.removeProduct(id);
      if (productEditId.value === id) resetProductForm();
      await renderAll();
      showToast(`Deleted "${target.name}" from database.`);
    } catch (err) {
      showToast(err.message || 'Could not delete product.');
    }
  }

  productsTableBody.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-edit-product]');
    if (editBtn) {
      startEditProduct(editBtn.dataset.editProduct);
      return;
    }
    const deleteBtn = event.target.closest('[data-delete-product]');
    if (deleteBtn) {
      deleteProduct(deleteBtn.dataset.deleteProduct);
    }
  });

  /* ------------------------------------------------------------------------
     Services CRUD
     ------------------------------------------------------------------------ */
  function resetServiceForm(hideCard = false) {
    serviceForm.reset();
    serviceEditId.value = '';
    serviceIconSelect.value = 'wrench';
    serviceFormTitle.textContent = 'Add New Service';
    serviceSubmitBtn.textContent = 'Add Service';
    cancelServiceEditBtn.textContent = 'Close';
    if (hideCard) serviceFormCard.hidden = true;
  }

  toggleServiceFormBtn.addEventListener('click', () => {
    resetServiceForm(false);
    serviceFormCard.hidden = false;
    serviceFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    serviceNameInput.focus();
  });

  cancelServiceEditBtn.addEventListener('click', () => {
    resetServiceForm(true);
  });

  serviceForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = serviceNameInput.value.trim();
    const price = Number(servicePriceInput.value);
    const icon = serviceIconSelect.value || 'wrench';
    const description = serviceDescInput.value.trim();

    if (!name || !description || !Number.isFinite(price)) {
      showToast('Please enter a valid service name, price, and description.');
      return;
    }

    const editId = serviceEditId.value;
    serviceSubmitBtn.disabled = true;

    try {
      if (editId) {
        await store.editService(editId, { name, price, icon, description });
        showToast(`Updated service "${name}" in local database!`);
      } else {
        await store.addService({ name, price, icon, description });
        showToast(`Added service "${name}" to local database — now live!`);
      }
      resetServiceForm(true);
      await renderAll();
    } catch (err) {
      if (err.status === 401) {
        await setAuthenticated(false);
        showToast('Session expired. Please log in again.');
      } else {
        showToast(err.message || 'Could not save service.');
      }
    } finally {
      serviceSubmitBtn.disabled = false;
    }
  });

  function startEditService(id) {
    const service = currentServices.find((s) => s.id === id);
    if (!service) return;

    serviceEditId.value = service.id;
    serviceNameInput.value = service.name;
    servicePriceInput.value = service.price ?? 0;
    serviceIconSelect.value = service.icon || 'wrench';
    serviceDescInput.value = service.description || '';

    serviceFormTitle.textContent = `Edit Service: ${service.name}`;
    serviceSubmitBtn.textContent = 'Update Service';
    cancelServiceEditBtn.textContent = 'Cancel Edit';
    serviceFormCard.hidden = false;
    serviceFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    serviceNameInput.focus();
  }

  async function deleteService(id) {
    const target = currentServices.find((s) => s.id === id);
    if (!target) return;
    if (!window.confirm(`Delete service "${target.name}" from the local database?`)) return;

    try {
      await store.removeService(id);
      if (serviceEditId.value === id) resetServiceForm(true);
      await renderAll();
      showToast(`Deleted service "${target.name}" from database.`);
    } catch (err) {
      showToast(err.message || 'Could not delete service.');
    }
  }

  servicesTableBody.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-edit-service]');
    if (editBtn) {
      startEditService(editBtn.dataset.editService);
      return;
    }
    const deleteBtn = event.target.closest('[data-delete-service]');
    if (deleteBtn) {
      deleteService(deleteBtn.dataset.deleteService);
    }
  });

  /* ------------------------------------------------------------------------
     Render Dashboard Stats & Tables
     ------------------------------------------------------------------------ */
  function renderStats(products, services) {
    totalProductsCount.textContent = String(products.length);
    totalServicesCount.textContent = String(services.length);

    const lowStock = products.filter((p) => Number(p.stock ?? 0) <= 10).length;
    productsTrendText.textContent =
      lowStock > 0
        ? `${products.length} stored (${lowStock} low stock)`
        : `${products.length} stored in database`;

    servicesTrendText.textContent = `${services.length} active IT services`;
  }

  function renderProductsTable(products) {
    if (!products.length) {
      productsTableBody.innerHTML =
        '<tr><td colspan="5" class="empty-row">No products yet. Use "Add New Product" above to add one.</td></tr>';
      return;
    }

    productsTableBody.innerHTML = products
      .map((product) => {
        const stock = Number(product.stock ?? 0);
        let badgeClass = 'stock-pill--in';
        let badgeText = 'In Stock';
        if (stock <= 0) {
          badgeClass = 'stock-pill--out';
          badgeText = 'Out of Stock';
        } else if (stock <= 10) {
          badgeClass = 'stock-pill--low';
          badgeText = 'Low Stock';
        }

        const thumbSrc = product.image || store.DEFAULT_PRODUCT_PLACEHOLDER;

        return `
          <tr>
            <td>
              <div class="cell-product">
                <img class="cell-thumb" src="${store.escapeHtml(thumbSrc)}" alt="${store.escapeHtml(product.name)}" />
                <span>${store.escapeHtml(product.name)}</span>
              </div>
            </td>
            <td>${store.escapeHtml(product.category || 'General')}</td>
            <td class="cell-price">${store.escapeHtml(store.formatPrice(product.price))}</td>
            <td>
              <span class="cell-stock">
                <span>${stock} in stock</span>
                <span class="stock-pill ${badgeClass}">${badgeText}</span>
              </span>
            </td>
            <td class="cell-actions">
              <button type="button" class="btn-table btn-table--edit" data-edit-product="${store.escapeHtml(product.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit
              </button>
              <button type="button" class="btn-table btn-table--delete" data-delete-product="${store.escapeHtml(product.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
                Delete
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderServicesTable(services) {
    if (!services.length) {
      servicesTableBody.innerHTML =
        '<tr><td colspan="4" class="empty-row">No services yet. Click "+ Add New Service" above to add one.</td></tr>';
      return;
    }

    servicesTableBody.innerHTML = services
      .map((service) => {
        const iconSvg = store.getServiceIconSvg(service.icon);
        return `
          <tr>
            <td>
              <div class="cell-service-name">
                <span class="cell-service-icon" aria-hidden="true">${iconSvg}</span>
                <span>${store.escapeHtml(service.name)}</span>
              </div>
            </td>
            <td class="cell-price">${store.escapeHtml(store.formatPrice(service.price ?? 0))}</td>
            <td>${store.escapeHtml(service.description)}</td>
            <td class="cell-actions">
              <button type="button" class="btn-table btn-table--edit" data-edit-service="${store.escapeHtml(service.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit
              </button>
              <button type="button" class="btn-table btn-table--delete" data-delete-service="${store.escapeHtml(service.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
                Delete
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  async function renderAll() {
    const [products, services] = await Promise.all([
      store.fetchProducts(),
      store.fetchServices()
    ]);
    currentProducts = products;
    currentServices = services;
    renderStats(products, services);
    renderProductsTable(products);
    renderServicesTable(services);
  }

  // Initialize connection & auth state
  await store.init();
  const loggedIn = await store.checkAdminSession();
  await setAuthenticated(loggedIn);
});
