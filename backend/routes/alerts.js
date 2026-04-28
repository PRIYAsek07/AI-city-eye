const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/alerts
router.get('/', (req, res) => {
  try {
    const { type, severity, status, limit = 50, offset = 0 } = req.query;
    let alerts = db.findAll('alerts', { tenant_id: req.tenantId });

    if (type) alerts = alerts.filter(a => a.type === type);
    if (severity) alerts = alerts.filter(a => a.severity >= parseInt(severity));
    if (status) alerts = alerts.filter(a => a.status === status);

    // Sort by created_at desc
    alerts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const total = alerts.length;
    const paged = alerts.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    // Enrich with camera info
    const enriched = paged.map(a => {
      const cam = db.findOne('cameras', { id: a.camera_id });
      return {
        ...a,
        camera_label: cam?.label || null,
        camera_zone: cam?.zone || null,
        latitude: cam?.latitude || null,
        longitude: cam?.longitude || null,
      };
    });

    res.json({ alerts: enriched, total, limit: parseInt(limit), offset: parseInt(offset) });
  } catch (err) {
    console.error('Get alerts error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/alerts/recent
router.get('/recent', (req, res) => {
  try {
    let alerts = db.findAll('alerts', { tenant_id: req.tenantId });
    alerts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const recent = alerts.slice(0, 20).map(a => {
      const cam = db.findOne('cameras', { id: a.camera_id });
      return { ...a, camera_label: cam?.label || null, camera_zone: cam?.zone || null };
    });
    res.json(recent);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/alerts/:id/acknowledge
router.put('/:id/acknowledge', (req, res) => {
  try {
    const alert = db.findOne('alerts', { id: req.params.id, tenant_id: req.tenantId });
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    const updated = db.update('alerts', { id: req.params.id }, {
      status: 'acknowledged',
      acknowledged_at: new Date().toISOString(),
    });
    const cam = db.findOne('cameras', { id: updated.camera_id });
    res.json({ ...updated, camera_label: cam?.label, camera_zone: cam?.zone });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/alerts/:id/resolve
router.put('/:id/resolve', (req, res) => {
  try {
    const alert = db.findOne('alerts', { id: req.params.id, tenant_id: req.tenantId });
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    const updated = db.update('alerts', { id: req.params.id }, {
      status: 'resolved',
      resolved_at: new Date().toISOString(),
    });
    const cam = db.findOne('cameras', { id: updated.camera_id });
    res.json({ ...updated, camera_label: cam?.label, camera_zone: cam?.zone });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
