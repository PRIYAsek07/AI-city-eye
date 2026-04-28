import { useState, useEffect } from 'react';
import { Camera, Plus, Edit2, Trash2, X, MapPin, Wifi, WifiOff } from 'lucide-react';
import api from '../api/client';

export default function Cameras() {
  const [cameras, setCameras] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCamera, setEditCamera] = useState(null);
  const [form, setForm] = useState({ label: '', zone: '', latitude: '', longitude: '', type: 'traffic', rtsp_url: '' });

  useEffect(() => {
    api.getCameras().then(setCameras).catch(console.error);
  }, []);

  const openAdd = () => {
    setEditCamera(null);
    setForm({ label: '', zone: '', latitude: '', longitude: '', type: 'traffic', rtsp_url: '' });
    setShowModal(true);
  };

  const openEdit = (cam) => {
    setEditCamera(cam);
    setForm({
      label: cam.label,
      zone: cam.zone || '',
      latitude: String(cam.latitude || ''),
      longitude: String(cam.longitude || ''),
      type: cam.type || 'traffic',
      rtsp_url: cam.rtsp_url || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      ...form,
      latitude: parseFloat(form.latitude) || 0,
      longitude: parseFloat(form.longitude) || 0,
    };
    try {
      if (editCamera) {
        const updated = await api.updateCamera(editCamera.id, data);
        setCameras((prev) => prev.map((c) => (c.id === editCamera.id ? updated : c)));
      } else {
        const created = await api.createCamera(data);
        setCameras((prev) => [created, ...prev]);
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this camera?')) return;
    try {
      await api.deleteCamera(id);
      setCameras((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleStatus = async (cam) => {
    const newStatus = cam.status === 'active' ? 'inactive' : 'active';
    try {
      const updated = await api.updateCamera(cam.id, { status: newStatus });
      setCameras((prev) => prev.map((c) => (c.id === cam.id ? updated : c)));
    } catch (err) {
      console.error(err);
    }
  };

  const zones = [...new Set(cameras.map(c => c.zone).filter(Boolean))];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Camera Management</h1>
          <p className="page-subtitle">{cameras.length} cameras configured</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} id="add-camera-btn">
          <Plus size={16} /> Add Camera
        </button>
      </div>

      {/* Zone summary */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {zones.map(zone => {
          const zoneCams = cameras.filter(c => c.zone === zone);
          const active = zoneCams.filter(c => c.status === 'active').length;
          return (
            <div key={zone} className="stat-card blue">
              <div className="stat-value" style={{ fontSize: 20 }}>{active}/{zoneCams.length}</div>
              <div className="stat-label">{zone}</div>
            </div>
          );
        })}
      </div>

      {/* Camera Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Camera</th>
                <th>Zone</th>
                <th>Type</th>
                <th>Location</th>
                <th>Status</th>
                <th>Open Alerts</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cameras.map((cam) => (
                <tr key={cam.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="stat-icon blue" style={{ width: 36, height: 36 }}>
                        <Camera size={18} />
                      </div>
                      <span style={{ fontWeight: 600 }}>{cam.label}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{cam.zone || '—'}</td>
                  <td>
                    <span className="badge" style={{ background: 'rgba(59,130,246,0.1)', color: 'var(--accent-blue)', textTransform: 'capitalize' }}>
                      {cam.type}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <div className="flex items-center gap-2">
                      <MapPin size={12} />
                      {cam.latitude?.toFixed(4)}, {cam.longitude?.toFixed(4)}
                    </div>
                  </td>
                  <td>
                    <button
                      className={`badge badge-${cam.status}`}
                      onClick={() => toggleStatus(cam)}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle"
                    >
                      {cam.status === 'active' ? <Wifi size={10} /> : <WifiOff size={10} />}
                      {cam.status}
                    </button>
                  </td>
                  <td>
                    {cam.open_alerts > 0 ? (
                      <span className="badge badge-open">{cam.open_alerts}</span>
                    ) : (
                      <span style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>None</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(cam)} title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleDelete(cam.id)} title="Delete"
                        style={{ color: 'var(--accent-red)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editCamera ? 'Edit Camera' : 'Add New Camera'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Camera Label</label>
                  <input className="form-input" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} required placeholder="e.g. Main St & 5th Ave" />
                </div>
                <div className="form-group">
                  <label className="form-label">Zone</label>
                  <input className="form-input" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} placeholder="e.g. Zone A - Downtown" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input className="form-input" type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="28.6139" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input className="form-input" type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="77.2090" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="traffic">Traffic</option>
                    <option value="surveillance">Surveillance</option>
                    <option value="parking">Parking</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">RTSP URL (optional)</label>
                  <input className="form-input" value={form.rtsp_url} onChange={(e) => setForm({ ...form, rtsp_url: e.target.value })} placeholder="rtsp://camera-ip:554/stream" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editCamera ? 'Save Changes' : 'Add Camera'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
