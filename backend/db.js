/**
 * AI City Eye — In-memory data store
 * Lightweight JSON store with SQLite-like query helpers.
 * Data persists to disk as JSON for restart resilience.
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DB_FILE = path.join(__dirname, 'data.json');

// ── Schema / Store ──────────────────────────────────────
let store = {
  tenants: [],
  users: [],
  cameras: [],
  alerts: [],
  traffic_metrics: [],
};

// Load from disk if exists
function loadFromDisk() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      store = JSON.parse(raw);
      console.log('💾 Loaded data from data.json');
      return true;
    }
  } catch (err) {
    console.error('Failed to load data.json:', err.message);
  }
  return false;
}

// Save to disk (debounced)
let saveTimer = null;
function saveToDisk() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2));
    } catch (err) {
      console.error('Failed to save data.json:', err.message);
    }
  }, 1000);
}

// ── Query Helpers ───────────────────────────────────────
const db = {
  // Get all records matching filter
  findAll(table, filter = {}) {
    let rows = store[table] || [];
    for (const [key, val] of Object.entries(filter)) {
      rows = rows.filter(r => r[key] === val);
    }
    return rows;
  },

  // Get one record
  findOne(table, filter = {}) {
    const rows = store[table] || [];
    return rows.find(r => {
      for (const [key, val] of Object.entries(filter)) {
        if (r[key] !== val) return false;
      }
      return true;
    }) || null;
  },

  // Count records
  count(table, filter = {}) {
    return db.findAll(table, filter).length;
  },

  // Insert a record
  insert(table, record) {
    if (!store[table]) store[table] = [];
    store[table].push(record);
    saveToDisk();
    return record;
  },

  // Update records matching filter
  update(table, filter, updates) {
    const rows = store[table] || [];
    let updated = null;
    for (let i = 0; i < rows.length; i++) {
      let match = true;
      for (const [key, val] of Object.entries(filter)) {
        if (rows[i][key] !== val) { match = false; break; }
      }
      if (match) {
        rows[i] = { ...rows[i], ...updates };
        updated = rows[i];
        break; // update first match only
      }
    }
    if (updated) saveToDisk();
    return updated;
  },

  // Delete records matching filter
  remove(table, filter) {
    const before = (store[table] || []).length;
    store[table] = (store[table] || []).filter(r => {
      for (const [key, val] of Object.entries(filter)) {
        if (r[key] !== val) return true;
      }
      return false;
    });
    saveToDisk();
    return before - store[table].length;
  },

  // Direct access to store
  getStore() { return store; },
};

// ── Seed Data ───────────────────────────────────────────
function seedDatabase() {
  if (store.tenants.length > 0) return;

  const tenantId = uuidv4();
  const adminId = uuidv4();

  // Tenant
  store.tenants.push({
    id: tenantId,
    name: 'Metro City',
    slug: 'metro-city',
    plan: 'professional',
    created_at: new Date().toISOString(),
  });

  // Users
  store.users.push({
    id: adminId,
    tenant_id: tenantId,
    email: 'admin@cityeye.ai',
    password_hash: bcrypt.hashSync('admin123', 10),
    name: 'Kokila',
    role: 'admin',
    created_at: new Date().toISOString(),
  });

  store.users.push({
    id: uuidv4(),
    tenant_id: tenantId,
    email: 'operator@cityeye.ai',
    password_hash: bcrypt.hashSync('operator123', 10),
    name: 'Kokila',
    role: 'operator',
    created_at: new Date().toISOString(),
  });

  // Cameras
  const camerasDef = [
    { label: 'Main St & 1st Ave',         lat: 28.6139, lng: 77.2090, zone: 'Zone A - Downtown',    type: 'traffic' },
    { label: 'Central Park Entrance',      lat: 28.6129, lng: 77.2295, zone: 'Zone A - Downtown',    type: 'surveillance' },
    { label: 'Highway I-95 North',         lat: 28.6353, lng: 77.2250, zone: 'Zone B - Highway',     type: 'traffic' },
    { label: 'Highway I-95 South',         lat: 28.6280, lng: 77.2100, zone: 'Zone B - Highway',     type: 'traffic' },
    { label: 'Market Square',              lat: 28.6508, lng: 77.2340, zone: 'Zone C - Commercial',  type: 'surveillance' },
    { label: 'School Zone - Lincoln High', lat: 28.6000, lng: 77.2150, zone: 'Zone D - Residential', type: 'traffic' },
    { label: 'Industrial Blvd',            lat: 28.5900, lng: 77.2400, zone: 'Zone E - Industrial',  type: 'traffic' },
    { label: 'City Hall Parking',          lat: 28.6180, lng: 77.2190, zone: 'Zone A - Downtown',    type: 'parking' },
    { label: 'Bridge Overpass Cam',        lat: 28.6420, lng: 77.2080, zone: 'Zone B - Highway',     type: 'traffic' },
    { label: 'Shopping Mall Entrance',     lat: 28.6050, lng: 77.2300, zone: 'Zone C - Commercial',  type: 'surveillance' },
    { label: 'Residential Block 7',        lat: 28.5950, lng: 77.2050, zone: 'Zone D - Residential', type: 'surveillance' },
    { label: 'Train Station Plaza',        lat: 28.6200, lng: 77.2450, zone: 'Zone F - Transit',     type: 'traffic' },
  ];

  const cameraIds = [];
  for (const cam of camerasDef) {
    const camId = uuidv4();
    cameraIds.push(camId);
    store.cameras.push({
      id: camId,
      tenant_id: tenantId,
      label: cam.label,
      rtsp_url: '',
      latitude: cam.lat,
      longitude: cam.lng,
      zone: cam.zone,
      type: cam.type,
      status: 'active',
      config: '{}',
      created_at: new Date().toISOString(),
    });
  }

  // Seed historical alerts (last 7 days)
  const alertTypes = ['accident', 'congestion', 'illegal_parking'];
  const alertTitles = {
    accident:        ['Vehicle Collision Detected', 'Multi-car Accident', 'Rear-end Collision', 'Side Impact Detected'],
    congestion:      ['Heavy Traffic Detected', 'Traffic Slowdown', 'Congestion Building', 'Gridlock Warning'],
    illegal_parking: ['Illegal Parking Detected', 'No-Park Zone Violation', 'Double Parking Detected', 'Fire Lane Blocked'],
  };
  const alertDescs = {
    accident:        'AI detected a vehicle collision event with high confidence. Emergency response may be required.',
    congestion:      'Traffic density exceeds normal thresholds. Average speed has dropped significantly.',
    illegal_parking: 'A vehicle has been stationary in a restricted zone beyond the allowed duration.',
  };

  for (let i = 0; i < 200; i++) {
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)];
    const severity = type === 'accident' ? Math.floor(Math.random() * 2) + 4 :
                     type === 'congestion' ? Math.floor(Math.random() * 3) + 2 :
                     Math.floor(Math.random() * 3) + 1;
    const titles = alertTitles[type];
    const title = titles[Math.floor(Math.random() * titles.length)];
    const camId = cameraIds[Math.floor(Math.random() * cameraIds.length)];
    const status = Math.random() > 0.3 ? 'resolved' : (Math.random() > 0.5 ? 'acknowledged' : 'open');
    const hoursAgo = Math.floor(Math.random() * 168);
    const createdAt = new Date(Date.now() - hoursAgo * 3600000).toISOString();

    store.alerts.push({
      id: uuidv4(),
      tenant_id: tenantId,
      camera_id: camId,
      type,
      severity,
      status,
      title,
      description: alertDescs[type],
      metadata: '{}',
      created_at: createdAt,
      acknowledged_at: status !== 'open' ? new Date(Date.now() - hoursAgo * 3600000 + Math.random() * 600000).toISOString() : null,
      resolved_at: status === 'resolved' ? new Date(Date.now() - hoursAgo * 3600000 + Math.random() * 1800000).toISOString() : null,
    });
  }

  // Seed traffic metrics (hourly for 7 days)
  for (let h = 0; h < 168; h++) {
    const d = new Date(Date.now() - h * 3600000);
    const hour = d.getHours();
    const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
    const isNight = hour >= 22 || hour <= 5;

    for (let c = 0; c < 4; c++) {
      const baseCount = isNight ? 15 : (isRushHour ? 120 : 60);
      store.traffic_metrics.push({
        tenant_id: tenantId,
        camera_id: cameraIds[c],
        vehicle_count: baseCount + Math.floor(Math.random() * 30 - 15),
        avg_speed: parseFloat((isRushHour ? 15 + Math.random() * 10 : (isNight ? 50 + Math.random() * 15 : 35 + Math.random() * 15)).toFixed(1)),
        congestion: isRushHour ? (Math.random() > 0.3 ? 3 : 2) : (isNight ? 0 : (Math.random() > 0.6 ? 2 : 1)),
        occupancy: parseFloat((isRushHour ? 0.8 + Math.random() * 0.15 : (isNight ? 0.05 + Math.random() * 0.1 : 0.3 + Math.random() * 0.3)).toFixed(2)),
        recorded_at: d.toISOString(),
      });
    }
  }

  saveToDisk();
  console.log('✅ Database seeded with demo data');
  console.log(`   Tenant: Metro City (${tenantId})`);
  console.log(`   Admin:  admin@cityeye.ai / admin123`);
  console.log(`   Cameras: ${camerasDef.length}`);
  console.log(`   Alerts: 200 historical`);
}

// Initialize
const loaded = loadFromDisk();
if (!loaded) seedDatabase();

module.exports = db;
