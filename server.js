/* ==========================================================================
   JC Icons — Local Web & SQLite Database Server
   Run with: node server.js   (or double-click start-server.bat)
   ========================================================================== */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const db = require('./database/db');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = __dirname;

const activeSessions = new Map(); // token -> { id, username, role, createdAt }

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function getAuthSession(req) {
  const token = req.headers['x-admin-token'];
  if (!token || typeof token !== 'string') return null;
  return activeSessions.get(token) || null;
}

function requireAdmin(req, res) {
  const session = getAuthSession(req);
  if (!session) {
    sendJson(res, 401, { error: 'Admin authentication required.' });
    return null;
  }
  return session;
}

function saveBase64Image(dataUrl, originalName = 'product') {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i.exec(String(dataUrl || ''));
  if (!match) return null;

  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image exceeds 5MB limit');
  }

  const safeSlug = String(originalName)
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'product';

  const fileName = `${safeSlug}-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}.${ext}`;
  const fullPath = path.join(db.UPLOADS_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);
  return `database/uploads/${fileName}`;
}

async function handleApi(req, res, urlObj) {
  const { pathname } = urlObj;
  const method = req.method.toUpperCase();

  try {
    // Health & DB info
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        engine: 'sqlite',
        databaseFile: 'database/jcicons.db',
        productsCount: db.getProducts().length,
        servicesCount: db.getServices().length
      });
    }

    // Combined public catalog
    if (pathname === '/api/catalog' && method === 'GET') {
      return sendJson(res, 200, {
        products: db.getProducts(),
        services: db.getServices(),
        settings: db.getSettings(false)
      });
    }

    // Verify floating badge confirmation code ("JCiCONS2026")
    if (pathname === '/api/auth/verify-code' && method === 'POST') {
      const body = await readJsonBody(req);
      const valid = db.verifyAccessCode(body.code);
      return sendJson(res, valid ? 200 : 403, { valid });
    }

    // Admin Login
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req);
      const admin = db.authenticateAdmin(body.username, body.password);
      if (!admin) {
        return sendJson(res, 401, { error: 'Invalid username or password.' });
      }
      const token = crypto.randomBytes(24).toString('hex');
      activeSessions.set(token, { ...admin, createdAt: Date.now() });
      return sendJson(res, 200, { token, admin });
    }

    // Admin Session Check
    if (pathname === '/api/auth/me' && method === 'GET') {
      const session = getAuthSession(req);
      if (!session) return sendJson(res, 401, { authenticated: false });
      return sendJson(res, 200, { authenticated: true, admin: session });
    }

    // Admin Logout
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const token = req.headers['x-admin-token'];
      if (token) activeSessions.delete(token);
      return sendJson(res, 200, { ok: true });
    }

    // Upload product image directly into ./database/uploads/
    if (pathname === '/api/upload' && method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const body = await readJsonBody(req);
      const savedPath = saveBase64Image(body.dataUrl, body.filename);
      if (!savedPath) {
        return sendJson(res, 400, { error: 'Invalid image data format.' });
      }
      return sendJson(res, 201, { url: savedPath });
    }

    // Products Endpoints
    if (pathname === '/api/products' && method === 'GET') {
      return sendJson(res, 200, db.getProducts());
    }

    if (pathname === '/api/products' && method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const body = await readJsonBody(req);
      if (!body.name || !String(body.name).trim()) {
        return sendJson(res, 400, { error: 'Product name is required.' });
      }
      if (typeof body.image === 'string' && body.image.startsWith('data:image/')) {
        body.image = saveBase64Image(body.image, body.name) || '';
      }
      const created = db.createProduct(body);
      return sendJson(res, 201, created);
    }

    const productMatch = /^\/api\/products\/([^/]+)$/.exec(pathname);
    if (productMatch) {
      const id = decodeURIComponent(productMatch[1]);
      if (method === 'GET') {
        const item = db.getProductById(id);
        return item ? sendJson(res, 200, item) : sendJson(res, 404, { error: 'Product not found.' });
      }
      if (method === 'PUT') {
        if (!requireAdmin(req, res)) return;
        const body = await readJsonBody(req);
        if (typeof body.image === 'string' && body.image.startsWith('data:image/')) {
          body.image = saveBase64Image(body.image, body.name || id) || '';
        }
        const updated = db.updateProduct(id, body);
        return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { error: 'Product not found.' });
      }
      if (method === 'DELETE') {
        if (!requireAdmin(req, res)) return;
        const deleted = db.deleteProduct(id);
        return deleted ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Product not found.' });
      }
    }

    // Services Endpoints
    if (pathname === '/api/services' && method === 'GET') {
      return sendJson(res, 200, db.getServices());
    }

    if (pathname === '/api/services' && method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const body = await readJsonBody(req);
      if (!body.name || !String(body.name).trim()) {
        return sendJson(res, 400, { error: 'Service name is required.' });
      }
      const created = db.createService(body);
      return sendJson(res, 201, created);
    }

    const serviceMatch = /^\/api\/services\/([^/]+)$/.exec(pathname);
    if (serviceMatch) {
      const id = decodeURIComponent(serviceMatch[1]);
      if (method === 'GET') {
        const item = db.getServiceById(id);
        return item ? sendJson(res, 200, item) : sendJson(res, 404, { error: 'Service not found.' });
      }
      if (method === 'PUT') {
        if (!requireAdmin(req, res)) return;
        const body = await readJsonBody(req);
        const updated = db.updateService(id, body);
        return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { error: 'Service not found.' });
      }
      if (method === 'DELETE') {
        if (!requireAdmin(req, res)) return;
        const deleted = db.deleteService(id);
        return deleted ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'Service not found.' });
      }
    }

    // Site Settings & Activity Logs
    if (pathname === '/api/settings' && method === 'GET') {
      return sendJson(res, 200, db.getSettings(false));
    }

    if (pathname === '/api/settings' && method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      const body = await readJsonBody(req);
      return sendJson(res, 200, db.updateSettings(body));
    }

    if (pathname === '/api/activity' && method === 'GET') {
      if (!requireAdmin(req, res)) return;
      return sendJson(res, 200, db.getRecentActivity(20));
    }

    // Reset Catalog
    if (pathname === '/api/reset' && method === 'POST') {
      if (!requireAdmin(req, res)) return;
      return sendJson(res, 200, db.resetCatalog());
    }

    return sendJson(res, 404, { error: 'API endpoint not found.' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal server error.' });
  }
}

function serveStatic(req, res, urlObj) {
  let relPath = decodeURIComponent(urlObj.pathname).replace(/^\/+/, '');
  if (!relPath) relPath = 'index.html';

  // Block direct download of raw database files or server source code
  const blocked = ['server.js', 'database/db.js', 'database/jcicons.db', 'database/jcicons.db-wal', 'database/jcicons.db-shm'];
  if (blocked.includes(relPath.toLowerCase()) || relPath.endsWith('.db')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const fullPath = path.resolve(ROOT_DIR, relPath);
  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  if (urlObj.pathname.startsWith('/api/')) {
    handleApi(req, res, urlObj);
  } else {
    serveStatic(req, res, urlObj);
  }
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('====================================================');
  console.log('  JC Icons Local Server & SQLite Database Running');
  console.log(`  Website:     http://${HOST}:${PORT}/`);
  console.log(`  Admin Panel: http://${HOST}:${PORT}/admin.html`);
  console.log(`  Database:    ${db.DB_PATH}`);
  console.log(`  Uploads Dir: ${db.UPLOADS_DIR}`);
  console.log('====================================================');
  console.log('');
});

