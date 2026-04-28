import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Video,
  AlertTriangle,
  BarChart3,
  Camera,
  Settings,
  LogOut,
  Shield,
} from 'lucide-react';

const navItems = [
  { to: '/',          icon: LayoutDashboard, label: 'Command Center', end: true },
  { to: '/feeds',     icon: Video,           label: 'Live Feeds' },
  { to: '/alerts',    icon: AlertTriangle,   label: 'Alerts' },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics' },
  { to: '/cameras',   icon: Camera,          label: 'Cameras' },
];

const adminItems = [
  { to: '/settings',  icon: Settings,        label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🏙️</div>
        <div className="sidebar-logo-text">
          <h1>AI City Eye</h1>
          <span>Urban Intelligence</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main Navigation</div>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon className="nav-icon" size={20} />
            <span>{item.label}</span>
            {item.to === '/alerts' && (
              <span className="nav-badge" id="alert-count-badge">!</span>
            )}
          </NavLink>
        ))}

        <div className="sidebar-section-label">Administration</div>
        {adminItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon className="nav-icon" size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="name">{user?.name || 'User'}</div>
            <div className="role">{user?.role || 'viewer'}</div>
          </div>
          <button className="btn-ghost btn-icon" onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
