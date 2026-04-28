const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/analytics/stats
router.get('/stats', (req, res) => {
  try {
    const tid = req.tenantId;
    const cameras = db.findAll('cameras', { tenant_id: tid });
    const activeCams = cameras.filter(c => c.status === 'active').length;
    const alerts = db.findAll('alerts', { tenant_id: tid });
    const openAlerts = alerts.filter(a => a.status === 'open').length;

    const oneDayAgo = new Date(Date.now() - 86400000).toISOString();
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const todayAlerts = alerts.filter(a => a.created_at >= oneDayAgo).length;
    const resolvedToday = alerts.filter(a => a.status === 'resolved' && a.resolved_at && a.resolved_at >= oneDayAgo).length;

    // Avg response time
    const acknowledged = alerts.filter(a => a.acknowledged_at && a.created_at >= sevenDaysAgo);
    let avgMinutes = 0;
    if (acknowledged.length > 0) {
      const totalMinutes = acknowledged.reduce((sum, a) => {
        return sum + (new Date(a.acknowledged_at) - new Date(a.created_at)) / 60000;
      }, 0);
      avgMinutes = parseFloat((totalMinutes / acknowledged.length).toFixed(1));
    }

    // By type
    const recentAlerts = alerts.filter(a => a.created_at >= sevenDaysAgo);
    const byType = {};
    recentAlerts.forEach(a => { byType[a.type] = (byType[a.type] || 0) + 1; });
    const incidents_by_type = Object.entries(byType).map(([type, count]) => ({ type, count }));

    // By severity
    const bySev = {};
    recentAlerts.forEach(a => { bySev[a.severity] = (bySev[a.severity] || 0) + 1; });
    const incidents_by_severity = Object.entries(bySev)
      .map(([severity, count]) => ({ severity: parseInt(severity), count }))
      .sort((a, b) => a.severity - b.severity);

    res.json({
      total_cameras: cameras.length,
      active_cameras: activeCams,
      open_alerts: openAlerts,
      today_alerts: todayAlerts,
      resolved_today: resolvedToday,
      avg_response_minutes: avgMinutes,
      incidents_by_type,
      incidents_by_severity,
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/trends
router.get('/trends', (req, res) => {
  try {
    const { days = 7 } = req.query;
    const tid = req.tenantId;
    const cutoff = new Date(Date.now() - parseInt(days) * 86400000).toISOString();

    const alerts = db.findAll('alerts', { tenant_id: tid }).filter(a => a.created_at >= cutoff);

    // Daily alerts
    const dailyMap = {};
    alerts.forEach(a => {
      const day = a.created_at.substring(0, 10);
      if (!dailyMap[day]) dailyMap[day] = {};
      dailyMap[day][a.type] = (dailyMap[day][a.type] || 0) + 1;
    });
    const daily_alerts = [];
    for (const [day, types] of Object.entries(dailyMap)) {
      for (const [type, count] of Object.entries(types)) {
        daily_alerts.push({ day, type, count });
      }
    }
    daily_alerts.sort((a, b) => a.day.localeCompare(b.day));

    // Hourly alerts
    const hourlyMap = {};
    alerts.forEach(a => {
      const hour = a.created_at.substring(0, 13) + ':00';
      if (!hourlyMap[hour]) hourlyMap[hour] = {};
      hourlyMap[hour][a.type] = (hourlyMap[hour][a.type] || 0) + 1;
    });
    const hourly_alerts = [];
    for (const [hour, types] of Object.entries(hourlyMap)) {
      for (const [type, count] of Object.entries(types)) {
        hourly_alerts.push({ hour, type, count });
      }
    }

    // Traffic trends
    const metrics = db.findAll('traffic_metrics', { tenant_id: tid }).filter(m => m.recorded_at >= cutoff);
    const trafficMap = {};
    metrics.forEach(m => {
      const hour = m.recorded_at.substring(0, 13) + ':00';
      if (!trafficMap[hour]) trafficMap[hour] = { vehicles: [], speed: [], congestion: [], occupancy: [] };
      trafficMap[hour].vehicles.push(m.vehicle_count);
      trafficMap[hour].speed.push(m.avg_speed);
      trafficMap[hour].congestion.push(m.congestion);
      trafficMap[hour].occupancy.push(m.occupancy);
    });
    const traffic_trends = Object.entries(trafficMap).map(([hour, data]) => ({
      hour,
      avg_vehicles: data.vehicles.reduce((s, v) => s + v, 0) / data.vehicles.length,
      avg_speed: data.speed.reduce((s, v) => s + v, 0) / data.speed.length,
      avg_congestion: data.congestion.reduce((s, v) => s + v, 0) / data.congestion.length,
      avg_occupancy: data.occupancy.reduce((s, v) => s + v, 0) / data.occupancy.length,
    })).sort((a, b) => a.hour.localeCompare(b.hour));

    res.json({ hourly_alerts, daily_alerts, traffic_trends });
  } catch (err) {
    console.error('Trends error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/congestion
router.get('/congestion', (req, res) => {
  try {
    const tid = req.tenantId;
    const metrics = db.findAll('traffic_metrics', { tenant_id: tid });
    if (metrics.length === 0) return res.json([]);

    // Get most recent metrics per camera
    const latest = {};
    metrics.forEach(m => {
      if (!latest[m.camera_id] || m.recorded_at > latest[m.camera_id].recorded_at) {
        latest[m.camera_id] = m;
      }
    });

    const result = Object.values(latest).map(m => {
      const cam = db.findOne('cameras', { id: m.camera_id });
      return {
        zone: cam?.zone,
        camera_label: cam?.label,
        congestion: m.congestion,
        avg_speed: m.avg_speed,
        vehicle_count: m.vehicle_count,
        occupancy: m.occupancy,
        recorded_at: m.recorded_at,
      };
    }).sort((a, b) => b.congestion - a.congestion);

    res.json(result);
  } catch (err) {
    console.error('Congestion error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/zones
router.get('/zones', (req, res) => {
  try {
    const tid = req.tenantId;
    const cameras = db.findAll('cameras', { tenant_id: tid });
    const oneDayAgo = new Date(Date.now() - 86400000).toISOString();
    const alerts = db.findAll('alerts', { tenant_id: tid }).filter(a => a.created_at >= oneDayAgo);

    const zoneMap = {};
    cameras.forEach(c => {
      if (!zoneMap[c.zone]) zoneMap[c.zone] = { zone: c.zone, camera_count: 0, open_alerts: 0, total_alerts: 0 };
      zoneMap[c.zone].camera_count++;
    });
    alerts.forEach(a => {
      const cam = db.findOne('cameras', { id: a.camera_id });
      if (cam && zoneMap[cam.zone]) {
        zoneMap[cam.zone].total_alerts++;
        if (a.status === 'open') zoneMap[cam.zone].open_alerts++;
      }
    });

    res.json(Object.values(zoneMap).sort((a, b) => b.open_alerts - a.open_alerts));
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
