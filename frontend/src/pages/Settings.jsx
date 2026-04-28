import { useAuth } from '../context/AuthContext';
import { User, Bell, Shield, Database, Globe, LogOut } from 'lucide-react';

export default function Settings() {
  const { user, logout } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and platform configuration</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Profile */}
        <div className="settings-section">
          <h3><User size={18} /> Profile</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={user?.name || ''} readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={user?.email || ''} readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <input className="form-input" value={user?.role || ''} readOnly style={{ textTransform: 'capitalize' }} />
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section">
          <h3><Bell size={18} /> Notification Preferences</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Email Alerts', desc: 'Receive critical alerts via email', checked: true },
              { label: 'Push Notifications', desc: 'Browser push for real-time alerts', checked: true },
              { label: 'SMS Alerts', desc: 'SMS for severity 4-5 incidents', checked: false },
              { label: 'Daily Summary', desc: 'Daily digest report at 9:00 AM', checked: true },
            ].map((item, i) => (
              <label key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{item.desc}</div>
                </div>
                <div style={{
                  width: 44,
                  height: 24,
                  borderRadius: 12,
                  background: item.checked ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
                  border: `1px solid ${item.checked ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                  position: 'relative',
                  transition: 'all 0.2s',
                  flexShrink: 0,
                }}>
                  <div style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: 'white',
                    position: 'absolute',
                    top: 2,
                    left: item.checked ? 22 : 2,
                    transition: 'left 0.2s',
                  }} />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="settings-section">
          <h3><Shield size={18} /> Security</h3>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input className="form-input" type="password" placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" placeholder="Enter new password" />
          </div>
          <button className="btn btn-secondary" style={{ width: '100%' }}>Update Password</button>
          <div style={{ marginTop: 16, padding: 12, background: 'rgba(59,130,246,0.06)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(59,130,246,0.1)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-blue)', marginBottom: 4 }}>Two-Factor Authentication</div>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>Add an extra layer of security to your account</div>
            <button className="btn btn-sm btn-secondary" style={{ marginTop: 8 }}>Enable 2FA</button>
          </div>
        </div>

        {/* Tenant Info */}
        <div className="settings-section">
          <h3><Database size={18} /> Organization</h3>
          <div className="form-group">
            <label className="form-label">Tenant Name</label>
            <input className="form-input" value="Metro City" readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Plan</label>
            <div style={{
              padding: '10px 14px',
              background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))',
              border: '1px solid rgba(59,130,246,0.2)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>Professional</span>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 8 }}>$999/mo</span>
              </div>
              <button className="btn btn-sm btn-primary">Upgrade</button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Data Region</label>
            <div className="flex items-center gap-2">
              <Globe size={14} style={{ color: 'var(--accent-emerald)' }} />
              <span style={{ fontSize: 13 }}>Asia Pacific (Mumbai)</span>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">API Key</label>
            <input className="form-input" value="sk_live_••••••••••••••••••••" readOnly
              style={{ fontFamily: 'monospace', fontSize: 12 }} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border-color)' }}>
        <button className="btn btn-danger" onClick={logout}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}
