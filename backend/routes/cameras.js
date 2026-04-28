const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const router = express.Router();

// GET /api/cameras
router.get('/', (req, res) => {
  try {
    const cameras = db.findAll('cameras', { tenant_id: req.tenantId });
    // Add open_alerts count
    const result = cameras.map(c => {
      const openAlerts = db.findAll('alerts').filter(a => a.camera_id === c.id && a.status === 'open').length;
      return { ...c, open_alerts: openAlerts };
    }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(result);
  } catch (err) {
    console.error('Get cameras error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/cameras/:id
router.get('/:id', (req, res) => {
  try {
    const camera = db.findOne('cameras', { id: req.params.id, tenant_id: req.tenantId });
    if (!camera) return res.status(404).json({ error: 'Camera not found' });
    res.json(camera);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/cameras
router.post('/', (req, res) => {
  try {
    const { label, rtsp_url, latitude, longitude, zone, type } = req.body;
    if (!label) return res.status(400).json({ error: 'Label is required' });

    const camera = {
      id: uuidv4(),
      tenant_id: req.tenantId,
      label,
      rtsp_url: rtsp_url || '',
      latitude: latitude || 0,
      longitude: longitude || 0,
      zone: zone || 'Unassigned',
      type: type || 'traffic',
      status: 'active',
      config: '{}',
      created_at: new Date().toISOString(),
    };
    db.insert('cameras', camera);
    res.status(201).json(camera);
  } catch (err) {
    console.error('Create camera error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/cameras/:id
router.put('/:id', (req, res) => {
  try {
    const camera = db.findOne('cameras', { id: req.params.id, tenant_id: req.tenantId });
    if (!camera) return res.status(404).json({ error: 'Camera not found' });

    const updates = {};
    const fields = ['label', 'rtsp_url', 'latitude', 'longitude', 'zone', 'type', 'status'];
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }

    const updated = db.update('cameras', { id: req.params.id }, updates);
    res.json(updated);
  } catch (err) {
    console.error('Update camera error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/cameras/:id
router.delete('/:id', (req, res) => {
  try {
    const camera = db.findOne('cameras', { id: req.params.id, tenant_id: req.tenantId });
    if (!camera) return res.status(404).json({ error: 'Camera not found' });
    db.remove('cameras', { id: req.params.id });
    res.json({ message: 'Camera deleted' });
  } catch (err) {
    console.error('Delete camera error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
