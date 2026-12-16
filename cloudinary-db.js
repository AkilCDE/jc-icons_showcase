/* ==========================================================================
   JC Icons — 100% Cloudinary Database Engine (Zero Local Database)
   Cloud Name: bcjwnfam | Unsigned Upload Preset: jciconsProduct_image
   Stores products, services, admins, settings, and logs directly on Cloudinary
   as versioned JSON records (jcicons_db_v1.json, jcicons_db_v2.json, ...)
   ========================================================================== */

const crypto = require('node:crypto');

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'bcjwnfam';
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'jciconsProduct_image';
const IMAGE_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
const RAW_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`;
const DB_PREFIX = 'jcicons_db_v';

const CLOUD_IMAGES = {
  logo: 'https://res.cloudinary.com/bcjwnfam/image/upload/c_crop,w_0.87,h_0.87,g_center/w_256,h_256,c_fill/r_max/f_png,q_auto/v1797402975/pi36xdgmn3jixyezkw2j.png',
  heroBg: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402691/vuzjmfc7zhefk8vlajat.jpg',
  systemUnit: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402565/u8cz1n20rlh5tki1bvsh.jpg',
  printer: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402692/ti1xaphxp1csdfuupq4r.jpg',
  laptop: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402692/mqh3qj0ypbydsepvx2ar.jpg',
  mouse: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402693/yagl44pnr8fkrtyxzycf.jpg',
  ink: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402694/lzwqpiipre8mw8pyubo7.jpg',
  cctv: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402694/ayai41xbj4jys9cgmrel.jpg',
  ethernet: 'https://res.cloudinary.com/bcjwnfam/image/upload/v1797402695/felg2bybquszidxbrr70.jpg'
};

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

const DEFAULT_SETTINGS = {
  brand_name: 'JC Icons',
  mobile: '+63 912 345 6789',
  email: 'support@jcicons.com',
  location: 'Available for Metro Manila & Online',
  facebook_name: 'JC Icons 2026 | Facebook Page',
  facebook_handle: '@jcicons2026',
  facebook_url: 'https://facebook.com/jcicons2026',
  admin_access_code: 'JCiCONS2026',
  cloudinary_cloud_name: CLOUD_NAME,
  cloudinary_upload_preset: UPLOAD_PRESET,
  logo_url: CLOUD_IMAGES.logo,
  hero_bg_url: CLOUD_IMAGES.heroBg
};

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const computed = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function publicIdForVersion(version) {
  return `${DB_PREFIX}${version}.json`;
}

function deliveryUrlForVersion(version) {
  return `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/v${Date.now()}/${publicIdForVersion(version)}`;
}

async function fetchVersionFromCloudinary(version) {
  const res = await fetch(deliveryUrlForVersion(version), { method: 'GET' });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Cloudinary read failed for v${version} (${res.status})`);
  }
  return res.json();
}

async function uploadImageBuffer(buffer, filename = 'product.jpg', mimeType = 'image/jpeg') {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimeType }), filename);
  form.append('upload_preset', UPLOAD_PRESET);

  const res = await fetch(IMAGE_UPLOAD_URL, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Cloudinary image upload failed (${res.status})`);
  }
  return data;
}

async function uploadBase64Image(dataUrl, filename = 'product.jpg') {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/i.exec(String(dataUrl || ''));
  if (!match) throw new Error('Invalid image data URL');

  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image exceeds 5MB limit');
  }

  const cleanName =
    (String(filename || 'product')
      .toLowerCase()
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'product') + `.${ext}`;

  return uploadImageBuffer(buffer, cleanName, mimeType);
}

async function uploadVersionToCloudinary(version, statePayload) {
  const pid = publicIdForVersion(version);
  const bodyObj = {
    ...statePayload,
    version,
    cloudName: CLOUD_NAME,
    uploadPreset: UPLOAD_PRESET,
    updatedAt: new Date().toISOString()
  };

  const form = new FormData();
  form.append('file', new Blob([JSON.stringify(bodyObj)], { type: 'application/json' }), pid);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('public_id', pid);

  const res = await fetch(RAW_UPLOAD_URL, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Cloudinary DB write failed (${res.status})`);
  }
  return data;
}

// In-memory cache backed 100% by Cloudinary versioned JSON (zero local DB files)
let currentVersion = 0;
let currentDbUrl = '';
let state = {
  products: [],
  services: [],
  admins: [],
  settings: { ...DEFAULT_SETTINGS },
  activityLogs: []
};
let initPromise = null;
let writeQueue = Promise.resolve();

async function discoverLatestFromCloudinary() {
  const v1 = await fetchVersionFromCloudinary(1);
  if (!v1) {
    return { version: 0, data: null };
  }

  let low = 1;
  let lowData = v1;
  let high = 2;

  // Exponential probe to find upper bound
  while (true) {
    const probe = await fetchVersionFromCloudinary(high);
    if (!probe) break;
    low = high;
    lowData = probe;
    high *= 2;
  }

  // Binary search between low (exists) and high (missing)
  while (low + 1 < high) {
    const mid = Math.floor((low + high) / 2);
    const probe = await fetchVersionFromCloudinary(mid);
    if (probe) {
      low = mid;
      lowData = probe;
    } else {
      high = mid;
    }
  }

  return {
    version: low,
    data: lowData,
    url: `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/${publicIdForVersion(low)}`
  };
}

function createInitialAdmin() {
  const { salt, hash } = hashPassword('jcicons2026');
  return [
    {
      id: 1,
      username: 'admin_jc',
      password_hash: hash,
      salt,
      role: 'JC Icons Administrator',
      createdAt: new Date().toISOString()
    }
  ];
}

async function persistToCloudinary() {
  const runWrite = async () => {
    let nextVer = currentVersion + 1;
    for (let attempts = 0; attempts < 12; attempts++) {
      const uploaded = await uploadVersionToCloudinary(nextVer, state);
      if (!uploaded.existing) {
        currentVersion = nextVer;
        currentDbUrl = uploaded.secure_url;
        return { version: currentVersion, secure_url: currentDbUrl };
      }
      nextVer += 1;
    }
    throw new Error('Could not allocate next Cloudinary DB version.');
  };

  writeQueue = writeQueue.then(runWrite, runWrite);
  return writeQueue;
}

async function ready() {
  if (!initPromise) {
    initPromise = (async () => {
      const latest = await discoverLatestFromCloudinary();
      if (latest.data && latest.version > 0) {
        currentVersion = latest.version;
        currentDbUrl = latest.url;
        state = {
          products: Array.isArray(latest.data.products) ? latest.data.products : [],
          services:
            Array.isArray(latest.data.services) && latest.data.services.length
              ? latest.data.services
              : JSON.parse(JSON.stringify(DEFAULT_SERVICES)),
          admins:
            Array.isArray(latest.data.admins) && latest.data.admins.length
              ? latest.data.admins
              : createInitialAdmin(),
          settings: { ...DEFAULT_SETTINGS, ...(latest.data.settings || {}) },
          activityLogs: Array.isArray(latest.data.activityLogs) ? latest.data.activityLogs : []
        };
      } else {
        // Fresh bootstrap if Cloudinary has no v1 yet
        state = {
          products: [],
          services: JSON.parse(JSON.stringify(DEFAULT_SERVICES)),
          admins: createInitialAdmin(),
          settings: { ...DEFAULT_SETTINGS },
          activityLogs: []
        };
        await persistToCloudinary();
      }
      return getInfo();
    })();
  }
  return initPromise;
}

function getInfo() {
  return {
    engine: 'cloudinary',
    cloudName: CLOUD_NAME,
    uploadPreset: UPLOAD_PRESET,
    version: currentVersion,
    dbUrl: currentDbUrl || `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/${publicIdForVersion(currentVersion)}`,
    productsCount: state.products.length,
    servicesCount: state.services.length
  };
}

function appendLog(action, entityType, entityName) {
  state.activityLogs.unshift({
    id: Date.now(),
    action,
    entityType,
    entityName,
    createdAt: new Date().toISOString()
  });
  if (state.activityLogs.length > 50) {
    state.activityLogs = state.activityLogs.slice(0, 50);
  }
}

function getProducts() {
  return state.products;
}

function getProductById(id) {
  return state.products.find((p) => p.id === id) || null;
}

async function createProduct(input) {
  const id = input.id || `prod-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const name = String(input.name || '').trim();
  const category = String(input.category || 'Tech Product').trim();
  const price = Number(input.price) || 0;
  const spec = String(input.spec || category).trim();
  const stock = Math.max(0, parseInt(input.stock, 10) || 0);
  const image = String(input.image || '').trim() || CLOUD_IMAGES.systemUnit;
  const description =
    String(input.description || '').trim() ||
    `${name} (${category}) — ${spec}. Available from JC Icons Sales & Services.`;
  const specs =
    Array.isArray(input.specs) && input.specs.length
      ? input.specs
      : [
          spec,
          `Category: ${category}`,
          `Availability: ${stock > 0 ? `${stock} in stock` : 'Available by order'}`,
          'Backed by JC Icons Sales & Support'
        ];

  const now = new Date().toISOString();
  const item = {
    id,
    name,
    category,
    price,
    spec,
    stock,
    image,
    description,
    specs,
    createdAt: now,
    updatedAt: now
  };

  state.products.unshift(item);
  appendLog('CREATE', 'product', name);
  await persistToCloudinary();
  return item;
}

async function updateProduct(id, input) {
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const existing = state.products[idx];

  const updated = {
    ...existing,
    name: input.name !== undefined ? String(input.name).trim() : existing.name,
    category: input.category !== undefined ? String(input.category).trim() : existing.category,
    price: input.price !== undefined ? Number(input.price) : existing.price,
    spec: input.spec !== undefined ? String(input.spec).trim() : existing.spec,
    stock: input.stock !== undefined ? Math.max(0, parseInt(input.stock, 10) || 0) : existing.stock,
    image:
      input.image !== undefined && String(input.image).trim() !== ''
        ? String(input.image).trim()
        : existing.image,
    description:
      input.description !== undefined ? String(input.description).trim() : existing.description,
    specs: Array.isArray(input.specs) ? input.specs : existing.specs,
    updatedAt: new Date().toISOString()
  };

  state.products[idx] = updated;
  appendLog('UPDATE', 'product', updated.name);
  await persistToCloudinary();
  return updated;
}

async function deleteProduct(id) {
  const existing = getProductById(id);
  if (!existing) return false;
  state.products = state.products.filter((p) => p.id !== id);
  appendLog('DELETE', 'product', existing.name);
  await persistToCloudinary();
  return true;
}

function getServices() {
  return state.services;
}

function getServiceById(id) {
  return state.services.find((s) => s.id === id) || null;
}

async function createService(input) {
  const id = input.id || `srv-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const name = String(input.name || '').trim();
  const price = Number(input.price) || 0;
  const icon = String(input.icon || 'wrench').trim();
  const description = String(input.description || '').trim();
  const includes =
    Array.isArray(input.includes) && input.includes.length
      ? input.includes
      : [
          'Professional assessment by JC Icons technicians',
          description || 'Reliable IT support & setup',
          'Fast turnaround & quality guarantee'
        ];

  const now = new Date().toISOString();
  const item = {
    id,
    name,
    price,
    icon,
    description,
    includes,
    createdAt: now,
    updatedAt: now
  };

  state.services.push(item);
  appendLog('CREATE', 'service', name);
  await persistToCloudinary();
  return item;
}

async function updateService(id, input) {
  const idx = state.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const existing = state.services[idx];

  const updated = {
    ...existing,
    name: input.name !== undefined ? String(input.name).trim() : existing.name,
    price: input.price !== undefined ? Number(input.price) : existing.price,
    icon: input.icon !== undefined ? String(input.icon).trim() : existing.icon,
    description:
      input.description !== undefined ? String(input.description).trim() : existing.description,
    includes: Array.isArray(input.includes) ? input.includes : existing.includes,
    updatedAt: new Date().toISOString()
  };

  state.services[idx] = updated;
  appendLog('UPDATE', 'service', updated.name);
  await persistToCloudinary();
  return updated;
}

async function deleteService(id) {
  const existing = getServiceById(id);
  if (!existing) return false;
  state.services = state.services.filter((s) => s.id !== id);
  appendLog('DELETE', 'service', existing.name);
  await persistToCloudinary();
  return true;
}

function getSettings(includeSecrets = false) {
  const copy = { ...state.settings };
  if (!includeSecrets) delete copy.admin_access_code;
  return copy;
}

async function updateSettings(updates) {
  for (const [key, value] of Object.entries(updates || {})) {
    if (key === 'admin_access_code') continue;
    state.settings[key] = String(value);
  }
  appendLog('UPDATE', 'settings', 'Site Contact Settings');
  await persistToCloudinary();
  return getSettings(false);
}

function verifyAccessCode(code) {
  const expected = state.settings.admin_access_code || DEFAULT_SETTINGS.admin_access_code;
  return String(code || '').trim() === expected;
}

function authenticateAdmin(username, password) {
  const cleanUser = String(username || '').trim();
  const admin = state.admins.find((a) => a.username === cleanUser);
  if (!admin) return null;
  const ok = verifyPassword(String(password || ''), admin.salt, admin.password_hash);
  if (!ok) return null;
  return { id: admin.id, username: admin.username, role: admin.role };
}

function getRecentActivity(limit = 20) {
  return state.activityLogs.slice(0, limit);
}

async function seedFullStateToCloudinary(seedPayload) {
  state = {
    products: seedPayload.products || [],
    services: seedPayload.services || JSON.parse(JSON.stringify(DEFAULT_SERVICES)),
    admins: seedPayload.admins || createInitialAdmin(),
    settings: { ...DEFAULT_SETTINGS, ...(seedPayload.settings || {}) },
    activityLogs: seedPayload.activityLogs || []
  };
  return persistToCloudinary();
}

async function resetServicesAndReloadBase() {
  const v1 = await fetchVersionFromCloudinary(1);
  if (v1 && Array.isArray(v1.products) && v1.products.length) {
    state.products = v1.products;
    state.services =
      Array.isArray(v1.services) && v1.services.length
        ? v1.services
        : JSON.parse(JSON.stringify(DEFAULT_SERVICES));
  } else {
    state.services = JSON.parse(JSON.stringify(DEFAULT_SERVICES));
  }
  appendLog('RESET', 'catalog', 'Restored JC Icons Cloudinary Baseline');
  await persistToCloudinary();
  return { products: state.products, services: state.services };
}

module.exports = {
  CLOUD_NAME,
  UPLOAD_PRESET,
  CLOUD_IMAGES,
  ready,
  getInfo,
  uploadImageBuffer,
  uploadBase64Image,
  persistToCloudinary,
  seedFullStateToCloudinary,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getSettings,
  updateSettings,
  verifyAccessCode,
  authenticateAdmin,
  getRecentActivity,
  resetCatalog: resetServicesAndReloadBase
};

