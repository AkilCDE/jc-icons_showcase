/* ==========================================================================
   JC Icons — 100% Cloudinary Store Client (No Local Database)
   Talks to server.js Cloudinary DB API, or directly to Cloudinary when opened via file://
   ========================================================================== */

(function (global) {
  const STORAGE_KEYS = {
    PRODUCTS: 'jc_icons_products_v2_cloud',
    SERVICES: 'jc_icons_services_v2_cloud',
    ADMIN_SESSION: 'jc_icons_admin_logged_in',
    ADMIN_TOKEN: 'jc_icons_admin_token'
  };

  const CLOUDINARY = {
    cloudName: 'bcjwnfam',
    uploadPreset: 'jciconsProduct_image',
    imageUploadUrl: 'https://api.cloudinary.com/v1_1/bcjwnfam/image/upload',
    rawUploadUrl: 'https://api.cloudinary.com/v1_1/bcjwnfam/raw/upload',
    dbPrefix: 'jcicons_db_v',
    logoUrl:
      'https://res.cloudinary.com/bcjwnfam/image/upload/c_crop,w_0.87,h_0.87,g_center/w_256,h_256,c_fill/r_max/f_png,q_auto/v1797402975/pi36xdgmn3jixyezkw2j.png',
    heroBgUrl:
      'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402691/vuzjmfc7zhefk8vlajat.jpg'
  };

  const ADMIN_CREDENTIALS = {
    username: 'admin_jc',
    password: 'jcicons2026'
  };

  const ACCESS_CODE_FALLBACK = 'JCiCONS2026';

  const SERVICE_ICONS = {
    wrench:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>',
    gauge:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /><circle cx="12" cy="14" r="1.5" fill="currentColor" /></svg>',
    shield:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>',
    bug:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2l1.88 1.88M14.12 3.88L16 2" /><path d="M9 7.13v-1a3 3 0 1 1 6 0v1" /><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" /><path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4" /></svg>',
    database:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" /><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" /></svg>',
    cpu:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>',
    download:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>',
    cloud:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /><polyline points="12 12 12 17" /><polyline points="9.5 14.5 12 12 14.5 14.5" /></svg>',
    wifi:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><circle cx="12" cy="20" r="1.2" fill="currentColor" /></svg>',
    server:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="6" rx="1.5" /><rect x="2" y="15" width="20" height="6" rx="1.5" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /><path d="M12 9v6" /></svg>',
    printer:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>',
    sparkles:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" /></svg>'
  };

  const DEFAULT_PRODUCT_PLACEHOLDER =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" fill="#ffffff"/><rect x="64" y="36" width="112" height="92" rx="14" fill="#eef9ef" stroke="#61cd57" stroke-width="3"/><path d="M98 78h44M98 94h28" stroke="#2c8c29" stroke-width="5" stroke-linecap="round"/><circle cx="144" cy="94" r="6" fill="#61cd57"/><text x="120" y="154" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#3b513d">JC Icons Product</text></svg>'
    );

  const DEFAULT_PRODUCTS = [
    {
      id: 'system-unit',
      name: 'System Unit',
      category: 'Desktop PC',
      price: 24999,
      spec: 'Desktop • Intel i5 Ready',
      stock: 14,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402565/u8cz1n20rlh5tki1bvsh.jpg',
      description:
        'Reliable desktop system unit built for office productivity, school workloads, and everyday multitasking with cool, quiet airflow.',
      specs: [
        'Intel Core i5 Ready Platform',
        '16GB DDR4 Memory & 512GB NVMe SSD',
        'Tempered Glass Mid-Tower Case with Green LED Fans',
        'Pre-tested with 1-Year JC Icons Hardware Support'
      ]
    },
    {
      id: 'printer',
      name: 'Printer',
      category: 'Office Equipment',
      price: 8500,
      spec: 'Print • Scan • Copy',
      stock: 18,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402692/ti1xaphxp1csdfuupq4r.jpg',
      description:
        'Compact multifunction all-in-one printer engineered for crisp documents, fast scanning, and low-cost high-yield everyday copying.',
      specs: [
        '3-in-1 Functionality: Print, Scan & Copy',
        'High-resolution monochrome & color document output',
        'Refillable high-capacity ink tank compatible',
        'USB & Wi-Fi ready for seamless home or office setup'
      ]
    },
    {
      id: 'laptop',
      name: 'Laptop',
      category: 'Computers',
      price: 39999,
      spec: '15.6" • SSD • 16GB RAM',
      stock: 8,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402692/mqh3qj0ypbydsepvx2ar.jpg',
      description:
        'Sleek 15.6-inch business and student laptop with fast solid-state storage and ample memory for smooth work anywhere.',
      specs: [
        '15.6" Full HD Anti-Glare Display',
        '16GB RAM + 512GB High-Speed NVMe SSD',
        'All-day battery life with fast charging support',
        'Ready for productivity, meetings, and online classes'
      ]
    },
    {
      id: 'mouse',
      name: 'Mouse',
      category: 'Accessories',
      price: 950,
      spec: 'Wireless • Ergonomic',
      stock: 32,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402693/yagl44pnr8fkrtyxzycf.jpg',
      description:
        'Ergonomic wireless optical mouse featuring smooth precision tracking, comfortable palm grip, and subtle JC Icons green accent lighting.',
      specs: [
        '2.4GHz Low-Latency Wireless Connection',
        'Adjustable DPI optical precision sensor',
        'Contoured ergonomic grip for all-day comfort',
        'Plug-and-play USB receiver compatible with Windows & macOS'
      ]
    },
    {
      id: 'ink',
      name: 'Ink',
      category: 'Supplies',
      price: 550,
      spec: 'Ink Refills • CMYK Set',
      stock: 45,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402694/lzwqpiipre8mw8pyubo7.jpg',
      description:
        'Genuine-grade CMYK printer refill ink bottles formulated for vibrant colors, sharp black text, and clog-free printhead protection.',
      specs: [
        'Complete CMYK Set: Black, Cyan, Magenta & Yellow',
        'High page yield for home and business printing',
        'Spill-free nozzle design for clean refills',
        'Fade-resistant, quick-drying dye & pigment formula'
      ]
    },
    {
      id: 'cctv',
      name: 'CCTV',
      category: 'Security',
      price: 4500,
      spec: 'HD 1080p • Night Vision',
      stock: 10,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402694/ayai41xbj4jys9cgmrel.jpg',
      description:
        'High-definition indoor/outdoor CCTV security camera designed for 24/7 monitoring with crisp infrared night vision and remote viewing.',
      specs: [
        'Full HD 1080p Crystal-Clear Video Capture',
        'Smart Infrared (IR) Night Vision Monitoring',
        'Weather-resistant housing with mounting bracket',
        'Compatible with DVR/NVR & mobile viewing apps'
      ]
    },
    {
      id: 'ethernet-cable',
      name: 'Ethernet Cable',
      category: 'Networking',
      price: 300,
      spec: 'Cat6 • 10m • High Speed',
      stock: 50,
      image: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402695/felg2bybquszidxbrr70.jpg',
      description:
        'Durable 10-meter Cat6 high-speed Ethernet patch cable delivering stable Gigabit connectivity for desktops, routers, switches, and CCTVs.',
      specs: [
        'Category 6 (Cat6) Gigabit Speed up to 1000 Mbps',
        '10-meter length with snagless RJ45 connectors',
        'Low-interference twisted pair copper wiring',
        'Ideal for home & office LAN setups'
      ]
    }
  ];

  const DEFAULT_SERVICES = [
    {
      id: 'computer-repair',
      name: 'Computer Repair',
      price: 800,
      icon: 'wrench',
      description: 'Hardware diagnostics, repair & component replacement',
      includes: [
        'Full hardware & power diagnostics',
        'Motherboard, PSU, screen, and keyboard replacement',
        'Thermal paste re-application & overheating fixes',
        'Post-repair stress testing and quality assurance'
      ]
    },
    {
      id: 'pc-tune-up',
      name: 'PC Tune Up',
      price: 500,
      icon: 'gauge',
      description: 'Performance optimization & full system cleanup',
      includes: [
        'Startup program & background process optimization',
        'Junk file, temporary cache, and registry cleanup',
        'Internal dust cleaning & fan airflow check',
        'Driver updates and system health verification'
      ]
    },
    {
      id: 'virus-removal',
      name: 'Virus Removal',
      price: 600,
      icon: 'shield',
      description: 'Complete virus detection, eradication & protection',
      includes: [
        'Deep multi-engine virus scanning and quarantine',
        'Removal of persistent startup & browser infections',
        'System file integrity repair',
        'Antivirus installation and real-time shield configuration'
      ]
    },
    {
      id: 'malware-removal',
      name: 'Malware Removal',
      price: 650,
      icon: 'bug',
      description: 'Thorough spyware, ransomware & malware cleanup',
      includes: [
        'Deep rootkit, spyware, and adware cleanup',
        'Browser reset and malicious extension removal',
        'Security hardening & firewall configuration',
        'Safe-browsing and password hygiene tips'
      ]
    },
    {
      id: 'data-recovery',
      name: 'Data Recovery',
      price: 1500,
      icon: 'database',
      description: 'Recover lost files, photos & important documents',
      includes: [
        'HDD, SSD, USB flash drive, and SD card recovery',
        'Partition repair and corrupted file extraction',
        'Confidential and privacy-first data handling',
        'Safe transfer to a healthy storage drive'
      ]
    },
    {
      id: 'hardware-upgrade',
      name: 'Hardware Upgrade',
      price: 700,
      icon: 'cpu',
      description: 'RAM, SSD, GPU & internal component upgrades',
      includes: [
        'HDD-to-SSD migration with OS cloning',
        'RAM memory expansion for smoother multitasking',
        'Graphics card (GPU) and power supply (PSU) upgrades',
        'Compatibility check and full installation testing'
      ]
    },
    {
      id: 'software-upgrade',
      name: 'Software Upgrade',
      price: 600,
      icon: 'download',
      description: 'OS installation, drivers & productivity updates',
      includes: [
        'Windows OS clean installation & upgrade',
        'Official hardware driver & BIOS updates',
        'Office suite and essential utility setup',
        'Pre-upgrade data backup assistance'
      ]
    },
    {
      id: 'online-backup',
      name: 'Online Backup Storage',
      price: 750,
      icon: 'cloud',
      description: 'Secure cloud backup solutions & automated sync',
      includes: [
        'Cloud storage setup & folder sync automation',
        'Scheduled daily/weekly backup policies',
        'Encrypted storage configuration for sensitive files',
        'Restore testing so your files are always recoverable'
      ]
    },
    {
      id: 'home-networking',
      name: 'Home Networking',
      price: 1200,
      icon: 'wifi',
      description: 'Wi-Fi setup, mesh router configuration & security',
      includes: [
        'Router, mesh Wi-Fi, and repeater installation',
        'Signal optimization & channel interference tuning',
        'WPA3 Wi-Fi security and guest network setup',
        'Wired Ethernet drops for desktops & consoles'
      ]
    },
    {
      id: 'office-networking',
      name: 'Office Networking',
      price: 2500,
      icon: 'server',
      description: 'Business LAN setup, cabling & ongoing maintenance',
      includes: [
        'Structured Cat6 cabling, patch panels & switches',
        'Shared network printers and local file server setup',
        'Business router, VLAN & firewall configuration',
        'Preventive maintenance and troubleshooting'
      ]
    },
    {
      id: 'printing-services',
      name: 'Printing Services',
      price: 50,
      icon: 'printer',
      description: 'Printing, photocopy, scanning & document services',
      includes: [
        'Black & white and vibrant full-color printing',
        'High-speed photocopying and document scanning',
        'ID photos, resumes, reports & handouts',
        'Clean print finishing and digital file preparation'
      ]
    }
  ];

  let dbConnected = false;
  let dbVersion = 1;
  let dbFileLabel = 'Cloudinary (bcjwnfam)';

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function safeParse(raw, fallback) {
    if (!raw) return clone(fallback);
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : clone(fallback);
    } catch {
      return clone(fallback);
    }
  }

  function getProducts() {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      saveProducts(DEFAULT_PRODUCTS);
      return clone(DEFAULT_PRODUCTS);
    }
    return safeParse(raw, DEFAULT_PRODUCTS);
  }

  function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  function getServices() {
    const raw = localStorage.getItem(STORAGE_KEYS.SERVICES);
    if (!raw) {
      saveServices(DEFAULT_SERVICES);
      return clone(DEFAULT_SERVICES);
    }
    return safeParse(raw, DEFAULT_SERVICES);
  }

  function saveServices(services) {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
  }

  function getToken() {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN) || '';
  }

  function setToken(token) {
    if (token) {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, token);
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    }
  }

  async function apiRequest(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = getToken();
    if (token) headers['X-Admin-Token'] = token;

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function fetchCloudinaryDirectState() {
    const fetchVer = async (v) => {
      const res = await fetch(
        `https://res.cloudinary.com/${CLOUDINARY.cloudName}/raw/upload/v${Date.now()}/${CLOUDINARY.dbPrefix}${v}.json`
      );
      if (res.status === 404) return null;
      if (!res.ok) return null;
      return res.json();
    };
    const v1 = await fetchVer(1);
    if (!v1) return null;
    let low = 1;
    let lowData = v1;
    let high = 2;
    while (true) {
      const probe = await fetchVer(high);
      if (!probe) break;
      low = high;
      lowData = probe;
      high *= 2;
    }
    while (low + 1 < high) {
      const mid = Math.floor((low + high) / 2);
      const probe = await fetchVer(mid);
      if (probe) {
        low = mid;
        lowData = probe;
      } else {
        high = mid;
      }
    }
    dbVersion = low;
    return lowData;
  }

  async function init() {
    if (!global.location || !global.location.protocol.startsWith('http')) {
      dbConnected = false;
      const direct = await fetchCloudinaryDirectState().catch(() => null);
      if (direct) {
        if (Array.isArray(direct.products)) saveProducts(direct.products);
        if (Array.isArray(direct.services)) saveServices(direct.services);
      }
      return { connected: false, mode: 'cloudinary-direct', version: dbVersion };
    }
    try {
      const health = await apiRequest('/api/health', { method: 'GET' });
      dbConnected = Boolean(health && health.ok);
      if (health.version) dbVersion = health.version;
      dbFileLabel = `Cloudinary (${health.cloudName || CLOUDINARY.cloudName} · v${dbVersion})`;
      return { connected: dbConnected, mode: 'cloudinary', version: dbVersion };
    } catch {
      dbConnected = false;
      return { connected: false, mode: 'cloudinary-direct', version: dbVersion };
    }
  }

  function isDatabaseConnected() {
    return dbConnected;
  }

  function getDatabaseFileLabel() {
    return dbFileLabel;
  }

  function getDatabaseVersion() {
    return dbVersion;
  }

  async function uploadImageToCloudinary(fileOrBlob, filename = 'product.jpg') {
    const form = new FormData();
    form.append('file', fileOrBlob, filename);
    form.append('upload_preset', CLOUDINARY.uploadPreset);

    const res = await fetch(CLOUDINARY.imageUploadUrl, {
      method: 'POST',
      body: form
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.secure_url) {
      throw new Error(data.error?.message || `Cloudinary upload failed (${res.status})`);
    }
    return data.secure_url;
  }

  async function syncCatalogToCloudinary() {
    if (dbConnected) {
      return apiRequest('/api/cloudinary/sync', { method: 'POST' });
    }
    const products = getProducts();
    const payload = {
      source: 'jc_icons_v2.db (browser sync)',
      cloudName: CLOUDINARY.cloudName,
      uploadPreset: CLOUDINARY.uploadPreset,
      syncedAt: new Date().toISOString(),
      totalProducts: products.length,
      products
    };
    const form = new FormData();
    form.append(
      'file',
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      'jc_icons_v2_products.json'
    );
    form.append('upload_preset', CLOUDINARY.uploadPreset);
    const res = await fetch(CLOUDINARY.rawUploadUrl, { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.secure_url) {
      throw new Error(data.error?.message || 'Cloudinary catalog sync failed');
    }
    return { secure_url: data.secure_url, totalProducts: products.length };
  }

  async function fetchProducts() {
    if (dbConnected) {
      const list = await apiRequest('/api/products', { method: 'GET' });
      saveProducts(list);
      return list;
    }
    return getProducts();
  }

  async function addProduct(input) {
    if (dbConnected) {
      const created = await apiRequest('/api/products', {
        method: 'POST',
        body: JSON.stringify(input)
      });
      await fetchProducts();
      return created;
    }
    const products = getProducts();
    const newProduct = {
      id: generateId('prod'),
      name: input.name,
      category: input.category || 'Tech Product',
      price: Number(input.price) || 0,
      spec: input.spec || input.category || 'Tech Product',
      stock: Math.max(0, parseInt(input.stock, 10) || 0),
      image: input.image || DEFAULT_PRODUCT_PLACEHOLDER,
      description:
        input.description ||
        `${input.name} (${input.category || 'Tech Product'}) — ${input.spec || ''}. Available from JC Icons Sales & Services.`,
      specs: input.specs || [
        input.spec || 'Quality Tech Product',
        `Category: ${input.category || 'Tech Product'}`,
        `Availability: ${Number(input.stock || 0) > 0 ? `${input.stock} in stock` : 'Available by order'}`,
        'Backed by JC Icons Sales & Support'
      ]
    };
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
  }

  async function editProduct(id, input) {
    if (dbConnected) {
      const updated = await apiRequest(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(input)
      });
      await fetchProducts();
      return updated;
    }
    const products = getProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    products[idx] = {
      ...products[idx],
      ...input,
      image: input.image || products[idx].image || DEFAULT_PRODUCT_PLACEHOLDER
    };
    saveProducts(products);
    return products[idx];
  }

  async function removeProduct(id) {
    if (dbConnected) {
      await apiRequest(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await fetchProducts();
      return true;
    }
    const products = getProducts().filter((p) => p.id !== id);
    saveProducts(products);
    return true;
  }

  async function fetchServices() {
    if (dbConnected) {
      const list = await apiRequest('/api/services', { method: 'GET' });
      saveServices(list);
      return list;
    }
    return getServices();
  }

  async function addService(input) {
    if (dbConnected) {
      const created = await apiRequest('/api/services', {
        method: 'POST',
        body: JSON.stringify(input)
      });
      await fetchServices();
      return created;
    }
    const services = getServices();
    const newService = {
      id: generateId('srv'),
      name: input.name,
      price: Number(input.price) || 0,
      icon: input.icon || 'wrench',
      description: input.description || '',
      includes: input.includes || [
        'Professional assessment by JC Icons technicians',
        input.description || 'Quality IT service',
        'Fast turnaround & quality guarantee'
      ]
    };
    services.push(newService);
    saveServices(services);
    return newService;
  }

  async function editService(id, input) {
    if (dbConnected) {
      const updated = await apiRequest(`/api/services/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(input)
      });
      await fetchServices();
      return updated;
    }
    const services = getServices();
    const idx = services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    services[idx] = { ...services[idx], ...input };
    saveServices(services);
    return services[idx];
  }

  async function removeService(id) {
    if (dbConnected) {
      await apiRequest(`/api/services/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await fetchServices();
      return true;
    }
    const services = getServices().filter((s) => s.id !== id);
    saveServices(services);
    return true;
  }

  async function verifyAdminAccessCode(code) {
    if (dbConnected) {
      try {
        const res = await apiRequest('/api/auth/verify-code', {
          method: 'POST',
          body: JSON.stringify({ code })
        });
        return Boolean(res.valid);
      } catch {
        return false;
      }
    }
    return String(code || '').trim() === ACCESS_CODE_FALLBACK;
  }

  async function loginAdmin(username, password) {
    if (dbConnected) {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      setToken(res.token);
      return res.admin;
    }
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setToken('local-demo-session');
      return { username, role: 'JC Icons Administrator' };
    }
    throw new Error('Invalid username or password. Use admin_jc / jcicons2026.');
  }

  async function checkAdminSession() {
    if (dbConnected) {
      if (!getToken()) return false;
      try {
        const res = await apiRequest('/api/auth/me', { method: 'GET' });
        return Boolean(res.authenticated);
      } catch {
        setToken('');
        return false;
      }
    }
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'true';
  }

  async function logoutAdmin() {
    if (dbConnected && getToken()) {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      } catch {
        // Ignore network errors during logout
      }
    }
    setToken('');
  }

  async function resetAllAsync() {
    if (dbConnected) {
      const res = await apiRequest('/api/reset', { method: 'POST' });
      saveProducts(res.products || []);
      saveServices(res.services || []);
      return res;
    }
    saveProducts(DEFAULT_PRODUCTS);
    saveServices(DEFAULT_SERVICES);
    return { products: getProducts(), services: getServices() };
  }

  function formatPrice(value, options = {}) {
    const num = Number(String(value).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num)) return String(value);
    if (num <= 0 && !options.allowZero) return 'Inquire for Price';
    const hasDecimals = Math.round(num * 100) % 100 !== 0;
    return (
      '₱' +
      num.toLocaleString('en-PH', {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2
      })
    );
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getServiceIconSvg(iconName) {
    return SERVICE_ICONS[iconName] || SERVICE_ICONS.wrench;
  }

  global.JCIconsStore = {
    STORAGE_KEYS,
    CLOUDINARY,
    ADMIN_CREDENTIALS,
    SERVICE_ICONS,
    DEFAULT_PRODUCT_PLACEHOLDER,
    DEFAULT_PRODUCTS,
    DEFAULT_SERVICES,
    init,
    isDatabaseConnected,
    getDatabaseFileLabel,
    getDatabaseVersion,
    uploadImageToCloudinary,
    syncCatalogToCloudinary,
    getProducts,
    saveProducts,
    getServices,
    saveServices,
    fetchProducts,
    addProduct,
    editProduct,
    removeProduct,
    fetchServices,
    addService,
    editService,
    removeService,
    verifyAdminAccessCode,
    loginAdmin,
    checkAdminSession,
    logoutAdmin,
    resetAllAsync,
    formatPrice,
    escapeHtml,
    generateId,
    getServiceIconSvg
  };
})(window);
