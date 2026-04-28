import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Camera, AlertTriangle, Clock, Activity, TrendingUp, TrendingDown, Zap, Shield } from 'lucide-react';
import api from '../api/client';
import { useSocket } from '../hooks/useSocket';

const alertIcons = {
  accident: '🚨',
  congestion: '🚦',
  illegal_parking: '🅿️',
};

const alertColors = {
  accident: '#ef4444',
  congestion: '#f59e0b',
  illegal_parking: '#8b5cf6',
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  // Handle both ISO (2024-01-01T00:00:00.000Z) and space-separated (2024-01-01 00:00:00)
  let d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    d = new Date(dateStr.replace(' ', 'T') + 'Z');
  }
  const diff = Math.max(0, Math.floor((now - d) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const { alerts: liveAlerts } = useSocket();

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
    api.getCameras().then(setCameras).catch(console.error);
    api.getRecentAlerts().then(setRecentAlerts).catch(console.error);
  }, []);

  // Merge live alerts with recent alerts
  const allAlerts = [...liveAlerts, ...recentAlerts].slice(0, 25);

  return (
    <div>
      {/* KPI Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-top">
            <div className="stat-icon blue"><Camera size={22} /></div>
            <div className="stat-trend up"><TrendingUp size={14} /> 100%</div>
          </div>
          <div className="stat-value">{stats?.active_cameras ?? '—'}</div>
          <div className="stat-label">Active Cameras</div>
        </div>

        <div className="stat-card red">
          <div className="stat-card-top">
            <div className="stat-icon red"><AlertTriangle size={22} /></div>
            <div className="stat-trend down"><Zap size={14} /> Live</div>
          </div>
          <div className="stat-value">{stats?.open_alerts ?? '—'}</div>
          <div className="stat-label">Open Alerts</div>
        </div>

        <div className="stat-card amber">
          <div className="stat-card-top">
            <div className="stat-icon amber"><Clock size={22} /></div>
          </div>
          <div className="stat-value">{stats?.avg_response_minutes ?? '—'}<span style={{ fontSize: 14, color: 'var(--text-tertiary)' }}> min</span></div>
          <div className="stat-label">Avg Response Time</div>
        </div>

        <div className="stat-card green">
          <div className="stat-card-top">
            <div className="stat-icon green"><Shield size={22} /></div>
            <div className="stat-trend up"><TrendingUp size={14} /></div>
          </div>
          <div className="stat-value">{stats?.resolved_today ?? '—'}</div>
          <div className="stat-label">Resolved Today</div>
        </div>
      </div>

      {/* Map + Alert Feed */}
      <div className="dashboard-grid">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '16px 20px', marginBottom: 0 }}>
            <div className="card-title">
              <Activity size={16} /> City Camera Map
            </div>
            <span className="card-subtitle">{cameras.length} cameras deployed</span>
          </div>
          <div className="dashboard-map">
            <MapContainer
              center={[28.6139, 77.2090]}
              zoom={12}
              style={{ height: '100%', minHeight: 380 }}
              zoomControl={true}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {cameras.map((cam) => {
                const hasAlerts = cam.open_alerts > 0;
                return (
                  <CircleMarker
                    key={cam.id}
                    center={[cam.latitude, cam.longitude]}
                    radius={hasAlerts ? 10 : 7}
                    fillColor={hasAlerts ? '#ef4444' : '#10b981'}
                    color={hasAlerts ? '#ef4444' : '#10b981'}
                    weight={2}
                    opacity={0.8}
                    fillOpacity={0.4}
                  >
                    <Popup>
                      <div style={{ color: 'var(--text-primary)' }}>
                        <strong>{cam.label}</strong><br />
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{cam.zone}</span><br />
                        <span style={{ fontSize: 12 }}>
                          Status: <span style={{ color: cam.status === 'active' ? '#10b981' : '#ef4444' }}>{cam.status}</span>
                        </span><br />
                        {hasAlerts && <span style={{ fontSize: 12, color: '#ef4444' }}>⚠️ {cam.open_alerts} open alert(s)</span>}
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Zap size={16} style={{ color: 'var(--accent-red)' }} /> Real-time Alerts
            </div>
            <span className="badge badge-open" style={{ fontSize: 10 }}>
              {allAlerts.filter(a => a.status === 'open').length} Open
            </span>
          </div>
          <div className="alert-feed">
            {allAlerts.length === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🛡️</div>
                <h3>All clear</h3>
                <p>No recent alerts</p>
              </div>
            ) : (
              allAlerts.map((alert, i) => (
                <div key={alert.id || i} className={`alert-feed-item ${i < liveAlerts.length ? 'new' : ''}`}>
                  <div className={`alert-feed-icon ${alert.type}`}>
                    {alertIcons[alert.type] || '⚠️'}
                  </div>
                  <div className="alert-feed-content">
                    <div className="alert-feed-title">{alert.title}</div>
                    <div className="alert-feed-meta">
                      <span>{alert.camera_label || 'Camera'}</span>
                      <span>•</span>
                      <span className={`badge badge-${alert.type}`} style={{ padding: '1px 6px', fontSize: 10 }}>
                        {alert.type?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="alert-feed-time">
                    {timeAgo(alert.created_at)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Zone Summary */}
      {stats?.incidents_by_type && (
        <div style={{ marginTop: 20 }}>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {stats.incidents_by_type.map((item) => (
              <div key={item.type} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{alertIcons[item.type]}</div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{item.count}</div>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)', textTransform: 'capitalize' }}>
                  {item.type.replace('_', ' ')} events (7d)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
