import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle, Eye, Clock, Filter, X } from 'lucide-react';
import api from '../api/client';
import { useSocket } from '../hooks/useSocket';

const typeLabels = {
  accident: '🚨 Accident',
  congestion: '🚦 Congestion',
  illegal_parking: '🅿️ Illegal Parking',
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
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

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const { alerts: liveAlerts } = useSocket();

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      const data = await api.getAlerts(params);
      setAlerts(data.alerts);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Add live alerts to the top
  const displayAlerts = statusFilter === 'open' || !statusFilter
    ? [...liveAlerts.filter(a => !alerts.find(ex => ex.id === a.id)), ...alerts]
    : alerts;

  const handleAcknowledge = async (id) => {
    try {
      const updated = await api.acknowledgeAlert(id);
      setAlerts(prev => prev.map(a => a.id === id ? updated : a));
      if (selectedAlert?.id === id) setSelectedAlert(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async (id) => {
    try {
      const updated = await api.resolveAlert(id);
      setAlerts(prev => prev.map(a => a.id === id ? updated : a));
      if (selectedAlert?.id === id) setSelectedAlert(updated);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Alert Management</h1>
          <p className="page-subtitle">{total} total alerts</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <Filter size={16} style={{ color: 'var(--text-tertiary)' }} />
        {['', 'open', 'acknowledged', 'resolved'].map((s) => (
          <button
            key={s}
            className={`filter-tab ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s || 'All'} {s === 'open' && `(${displayAlerts.filter(a => a.status === 'open').length})`}
          </button>
        ))}
        <div style={{ width: 1, height: 20, background: 'var(--border-color)' }} />
        {['', 'accident', 'congestion', 'illegal_parking'].map((t) => (
          <button
            key={t}
            className={`filter-tab ${typeFilter === t ? 'active' : ''}`}
            onClick={() => setTypeFilter(t)}
          >
            {t ? typeLabels[t] : '🔍 All Types'}
          </button>
        ))}
      </div>

      {/* Alert Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Alert</th>
                <th>Type</th>
                <th>Camera / Zone</th>
                <th>Status</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayAlerts.map((alert) => (
                <tr key={alert.id} onClick={() => setSelectedAlert(alert)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className={`severity-dot severity-${alert.severity}`} />
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{alert.severity}/5</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 2 }}>{alert.title}</div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${alert.type}`}>
                      {alert.type?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div>
                      <div style={{ fontSize: 13 }}>{alert.camera_label || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{alert.camera_zone || ''}</div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                    {timeAgo(alert.created_at)}
                  </td>
                  <td>
                    <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                      {alert.status === 'open' && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleAcknowledge(alert.id)}
                          title="Acknowledge"
                        >
                          <Eye size={14} /> ACK
                        </button>
                      )}
                      {(alert.status === 'open' || alert.status === 'acknowledged') && (
                        <button
                          className="btn btn-sm"
                          style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--accent-emerald)', border: '1px solid rgba(16,185,129,0.2)' }}
                          onClick={() => handleResolve(alert.id)}
                          title="Resolve"
                        >
                          <CheckCircle size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {displayAlerts.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <h3>No alerts found</h3>
                      <p>Try adjusting your filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="modal-overlay" onClick={() => setSelectedAlert(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Alert Detail</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelectedAlert(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert-detail-header">
                <div className={`alert-feed-icon ${selectedAlert.type}`} style={{ width: 48, height: 48, fontSize: 24 }}>
                  {typeLabels[selectedAlert.type]?.split(' ')[0]}
                </div>
                <div className="alert-detail-info" style={{ flex: 1 }}>
                  <h3>{selectedAlert.title}</h3>
                  <div className="flex gap-2">
                    <span className={`badge badge-${selectedAlert.type}`}>{selectedAlert.type?.replace('_', ' ')}</span>
                    <span className={`badge badge-${selectedAlert.status}`}>{selectedAlert.status}</span>
                  </div>
                </div>
              </div>

              <p className="alert-detail-desc">{selectedAlert.description}</p>

              <div className="alert-detail-meta">
                <div className="alert-meta-item">
                  <span className="alert-meta-label">Camera</span>
                  <span className="alert-meta-value">{selectedAlert.camera_label || '—'}</span>
                </div>
                <div className="alert-meta-item">
                  <span className="alert-meta-label">Zone</span>
                  <span className="alert-meta-value">{selectedAlert.camera_zone || '—'}</span>
                </div>
                <div className="alert-meta-item">
                  <span className="alert-meta-label">Severity</span>
                  <span className="alert-meta-value flex items-center gap-2">
                    <div className={`severity-dot severity-${selectedAlert.severity}`} />
                    {selectedAlert.severity}/5
                  </span>
                </div>
                <div className="alert-meta-item">
                  <span className="alert-meta-label">Detected At</span>
                  <span className="alert-meta-value">{timeAgo(selectedAlert.created_at)}</span>
                </div>
                {selectedAlert.confidence && (
                  <div className="alert-meta-item">
                    <span className="alert-meta-label">AI Confidence</span>
                    <span className="alert-meta-value">{(selectedAlert.confidence * 100).toFixed(0)}%</span>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              {selectedAlert.status === 'open' && (
                <button className="btn btn-secondary" onClick={() => handleAcknowledge(selectedAlert.id)}>
                  <Eye size={16} /> Acknowledge
                </button>
              )}
              {selectedAlert.status !== 'resolved' && (
                <button className="btn btn-primary" onClick={() => handleResolve(selectedAlert.id)}>
                  <CheckCircle size={16} /> Resolve
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
