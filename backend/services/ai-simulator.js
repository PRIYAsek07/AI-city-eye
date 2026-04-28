const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const alertConfigs = {
  accident: {
    titles: [
      'Vehicle Collision Detected',
      'Multi-vehicle Accident',
      'Rear-end Collision Alert',
      'Side Impact Detected',
      'Pedestrian Incident Alert',
    ],
    description: 'AI detected a potential vehicle collision event. Confidence level is high. Immediate review recommended.',
    severityRange: [4, 5],
    weight: 0.15,
  },
  congestion: {
    titles: [
      'Heavy Traffic Buildup',
      'Traffic Slowdown Detected',
      'Congestion Level Critical',
      'Gridlock Warning Issued',
      'Traffic Flow Degraded',
    ],
    description: 'Traffic density exceeds normal thresholds. Average speed has dropped below acceptable levels.',
    severityRange: [2, 4],
    weight: 0.50,
  },
  illegal_parking: {
    titles: [
      'Illegal Parking Detected',
      'No-Park Zone Violation',
      'Double Parking Alert',
      'Fire Lane Obstruction',
      'Handicap Zone Violation',
    ],
    description: 'Vehicle stationary in restricted zone beyond allowed duration. Citation may be warranted.',
    severityRange: [1, 3],
    weight: 0.35,
  },
};

function pickWeightedType() {
  const r = Math.random();
  if (r < 0.15) return 'accident';
  if (r < 0.65) return 'congestion';
  return 'illegal_parking';
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startSimulator(io) {
  console.log('🤖 AI Simulator started — generating detection events');

  function generateEvent() {
    try {
      const tenants = db.findAll('tenants');
      if (tenants.length === 0) return;
      const tenant = tenants[0];

      const cameras = db.findAll('cameras', { tenant_id: tenant.id }).filter(c => c.status === 'active');
      if (cameras.length === 0) return;

      const camera = cameras[Math.floor(Math.random() * cameras.length)];
      const type = pickWeightedType();
      const config = alertConfigs[type];
      const severity = randomInt(config.severityRange[0], config.severityRange[1]);
      const title = config.titles[Math.floor(Math.random() * config.titles.length)];

      const now = new Date().toISOString();
      const alert = {
        id: uuidv4(),
        tenant_id: tenant.id,
        camera_id: camera.id,
        type,
        severity,
        status: 'open',
        title,
        description: config.description,
        metadata: '{}',
        created_at: now,
        acknowledged_at: null,
        resolved_at: null,
      };

      db.insert('alerts', alert);

      // Broadcast with camera info
      const broadcast = {
        ...alert,
        camera_label: camera.label,
        camera_zone: camera.zone,
        latitude: camera.latitude,
        longitude: camera.longitude,
        confidence: (0.85 + Math.random() * 0.14).toFixed(2),
      };

      io.to(`tenant:${tenant.id}`).emit('new-alert', broadcast);

      // Update traffic metrics for congestion events
      if (type === 'congestion') {
        const hour = new Date().getHours();
        const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
        db.insert('traffic_metrics', {
          tenant_id: tenant.id,
          camera_id: camera.id,
          vehicle_count: randomInt(isRushHour ? 80 : 40, isRushHour ? 150 : 80),
          avg_speed: parseFloat((isRushHour ? 10 + Math.random() * 15 : 30 + Math.random() * 20).toFixed(1)),
          congestion: severity >= 4 ? 3 : severity >= 3 ? 2 : 1,
          occupancy: parseFloat((0.3 + Math.random() * 0.5).toFixed(2)),
          recorded_at: now,
        });
      }
    } catch (err) {
      console.error('AI Simulator error:', err);
    }

    // Schedule next event in 3–8 seconds
    setTimeout(generateEvent, randomInt(3000, 8000));
  }

  setTimeout(generateEvent, 2000);
}

module.exports = { startSimulator };
