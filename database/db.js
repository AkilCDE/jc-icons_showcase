/* ==========================================================================
   JC Icons — Local SQLite Database Manager (Zero external dependencies)
   Uses Node.js built-in node:sqlite and stores data inside ./database/
   ========================================================================== */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DB_DIR = __dirname;
const DB_PATH = path.join(DB_DIR, 'jcicons.db');
const UPLOADS_DIR = path.join(DB_DIR, 'uploads');
const SNAPSHOT_PATH = path.join(DB_DIR, 'catalog-snapshot.json');

fs.mkdirSync(DB_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DEFAULT_PRODUCTS = [
  {
    id: 'system-unit',
    name: 'System Unit',
    category: 'Desktop PC',
    price: 24999,
    spec: 'Desktop • Intel i5 Ready',
    stock: 14,
    image: 'assets/product-system-unit.jpg',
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
    image: 'assets/product-printer.jpg',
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
    image: 'assets/product-laptop.jpg',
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
    image: 'assets/product-mouse.jpg',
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
    image: 'assets/product-ink.jpg',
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
    image: 'assets/product-cctv.jpg',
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
    image: 'assets/product-ethernet.jpg',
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

const DEFAULT_SETTINGS = {
  brand_name: 'JC Icons',
  mobile: '+63 912 345 6789',
  email: 'support@jcicons.com',
  location: 'Available for Metro Manila & Online',
  facebook_name: 'JC Icons 2026 | Facebook Page',
  facebook_handle: '@jcicons2026',
  facebook_url: 'https://facebook.com/jcicons2026',
  admin_access_code: 'JCiCONS2026'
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

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = DELETE;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Tech Product',
      price REAL NOT NULL DEFAULT 0,
      spec TEXT NOT NULL DEFAULT '',
      stock INTEGER NOT NULL DEFAULT 0,
      image TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      specs_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      icon TEXT NOT NULL DEFAULT 'wrench',
      description TEXT NOT NULL DEFAULT '',
      includes_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Administrator',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedProducts() {
  const insert = db.prepare(`
    INSERT INTO products (id, name, category, price, spec, stock, image, description, specs_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  DEFAULT_PRODUCTS.forEach((p, idx) => {
    insert.run(
      p.id,
      p.name,
      p.category,
      p.price,
      p.spec,
      p.stock,
      p.image,
      p.description,
      JSON.stringify(p.specs || []),
      idx + 1
    );
  });
}

function seedServices() {
  const insert = db.prepare(`
    INSERT INTO services (id, name, price, icon, description, includes_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  DEFAULT_SERVICES.forEach((s, idx) => {
    insert.run(
      s.id,
      s.name,
      s.price,
      s.icon,
      s.description,
      JSON.stringify(s.includes || []),
      idx + 1
    );
  });
}

function seedInitialData() {
  const prodCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (prodCount === 0) seedProducts();

  const srvCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (srvCount === 0) seedServices();

  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (adminCount === 0) {
    const { salt, hash } = hashPassword('jcicons2026');
    db.prepare('INSERT INTO admins (username, password_hash, salt, role) VALUES (?, ?, ?, ?)').run(
      'admin_jc',
      hash,
      salt,
      'JC Icons Administrator'
    );
  }

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)'
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, String(value));
  }
}

function parseJsonArray(raw) {
  try {
    const val = JSON.parse(raw);
    return Array.isArray(val) ? val : [];
  } catch {
    return [];
  }
}

function mapProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    spec: row.spec,
    stock: Number(row.stock),
    image: row.image,
    description: row.description,
    specs: parseJsonArray(row.specs_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapServiceRow(row) {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    icon: row.icon,
    description: row.description,
    includes: parseJsonArray(row.includes_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function writeSnapshot() {
  try {
    const payload = {
      updatedAt: new Date().toISOString(),
      databaseFile: 'database/jcicons.db',
      products: getProducts(),
      services: getServices(),
      settings: getSettings(false),
      recentActivity: getRecentActivity(20)
    };
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  } catch {
    // Non-fatal snapshot error
  }
}

function logActivity(action, entityType, entityName) {
  db.prepare(
    'INSERT INTO activity_logs (action, entity_type, entity_name) VALUES (?, ?, ?)'
  ).run(action, entityType, entityName);
}

function getRecentActivity(limit = 15) {
  return db
    .prepare(
      'SELECT id, action, entity_type AS entityType, entity_name AS entityName, created_at AS createdAt FROM activity_logs ORDER BY id DESC LIMIT ?'
    )
    .all(limit);
}

function getProducts() {
  const rows = db
    .prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC')
    .all();
  return rows.map(mapProductRow);
}

function getProductById(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return row ? mapProductRow(row) : null;
}

function createProduct(input) {
  const id = input.id || `prod-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM products').get().maxOrder;
  const name = String(input.name || '').trim();
  const category = String(input.category || 'Tech Product').trim();
  const price = Number(input.price) || 0;
  const spec = String(input.spec || category).trim();
  const stock = Math.max(0, parseInt(input.stock, 10) || 0);
  const image = String(input.image || '').trim();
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

  db.prepare(`
    INSERT INTO products (id, name, category, price, spec, stock, image, description, specs_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, category, price, spec, stock, image, description, JSON.stringify(specs), maxOrder + 1);

  logActivity('CREATE', 'product', name);
  writeSnapshot();
  return getProductById(id);
}

function updateProduct(id, input) {
  const existing = getProductById(id);
  if (!existing) return null;

  const name = input.name !== undefined ? String(input.name).trim() : existing.name;
  const category = input.category !== undefined ? String(input.category).trim() : existing.category;
  const price = input.price !== undefined ? Number(input.price) : existing.price;
  const spec = input.spec !== undefined ? String(input.spec).trim() : existing.spec;
  const stock = input.stock !== undefined ? Math.max(0, parseInt(input.stock, 10) || 0) : existing.stock;
  const image = input.image !== undefined && input.image !== '' ? String(input.image).trim() : existing.image;
  const description = input.description !== undefined ? String(input.description).trim() : existing.description;
  const specs = Array.isArray(input.specs) ? input.specs : existing.specs;

  db.prepare(`
    UPDATE products
    SET name = ?, category = ?, price = ?, spec = ?, stock = ?, image = ?, description = ?, specs_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(name, category, price, spec, stock, image, description, JSON.stringify(specs), id);

  logActivity('UPDATE', 'product', name);
  writeSnapshot();
  return getProductById(id);
}

function deleteProduct(id) {
  const existing = getProductById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logActivity('DELETE', 'product', existing.name);
  writeSnapshot();
  return true;
}

function getServices() {
  const rows = db
    .prepare('SELECT * FROM services ORDER BY sort_order ASC, created_at ASC')
    .all();
  return rows.map(mapServiceRow);
}

function getServiceById(id) {
  const row = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  return row ? mapServiceRow(row) : null;
}

function createService(input) {
  const id = input.id || `srv-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM services').get().maxOrder;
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

  db.prepare(`
    INSERT INTO services (id, name, price, icon, description, includes_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, price, icon, description, JSON.stringify(includes), maxOrder + 1);

  logActivity('CREATE', 'service', name);
  writeSnapshot();
  return getServiceById(id);
}

function updateService(id, input) {
  const existing = getServiceById(id);
  if (!existing) return null;

  const name = input.name !== undefined ? String(input.name).trim() : existing.name;
  const price = input.price !== undefined ? Number(input.price) : existing.price;
  const icon = input.icon !== undefined ? String(input.icon).trim() : existing.icon;
  const description = input.description !== undefined ? String(input.description).trim() : existing.description;
  const includes = Array.isArray(input.includes) ? input.includes : existing.includes;

  db.prepare(`
    UPDATE services
    SET name = ?, price = ?, icon = ?, description = ?, includes_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(name, price, icon, description, JSON.stringify(includes), id);

  logActivity('UPDATE', 'service', name);
  writeSnapshot();
  return getServiceById(id);
}

function deleteService(id) {
  const existing = getServiceById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM services WHERE id = ?').run(id);
  logActivity('DELETE', 'service', existing.name);
  writeSnapshot();
  return true;
}

function getSettings(includeSecrets = false) {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const obj = {};
  for (const row of rows) {
    if (!includeSecrets && row.key === 'admin_access_code') continue;
    obj[row.key] = row.value;
  }
  return obj;
}

function updateSettings(updates) {
  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const [key, value] of Object.entries(updates)) {
    if (key === 'admin_access_code') continue;
    upsert.run(key, String(value));
  }
  logActivity('UPDATE', 'settings', 'Site Contact Settings');
  writeSnapshot();
  return getSettings(false);
}

function verifyAccessCode(code) {
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'admin_access_code'")
    .get();
  const expected = row ? row.value : DEFAULT_SETTINGS.admin_access_code;
  return String(code || '').trim() === expected;
}

function authenticateAdmin(username, password) {
  const row = db.prepare('SELECT * FROM admins WHERE username = ?').get(String(username || '').trim());
  if (!row) return null;
  const valid = verifyPassword(String(password || ''), row.salt, row.password_hash);
  if (!valid) return null;
  logActivity('LOGIN', 'admin', row.username);
  writeSnapshot();
  return {
    id: row.id,
    username: row.username,
    role: row.role
  };
}

function resetCatalog() {
  db.exec('DELETE FROM products; DELETE FROM services;');
  seedProducts();
  seedServices();
  logActivity('RESET', 'catalog', 'Default JC Icons Catalog');
  writeSnapshot();
  return { products: getProducts(), services: getServices() };
}

initSchema();
seedInitialData();
writeSnapshot();

module.exports = {
  DB_PATH,
  UPLOADS_DIR,
  SNAPSHOT_PATH,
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
  resetCatalog,
  getRecentActivity
};

