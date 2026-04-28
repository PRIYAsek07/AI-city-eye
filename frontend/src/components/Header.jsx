import { useLocation } from 'react-router-dom';
import { Search, Bell, Wifi, WifiOff } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';

const pageNames = {
  '/': 'Command Center',
  '/feeds': 'Live Feeds',
  '/alerts': 'Alert Management',
  '/analytics': 'Analytics & Reports',
  '/cameras': 'Camera Management',
  '/settings': 'Settings',
};

export default function Header() {
  const location = useLocation();
  const { connected } = useSocket();
  const pageName = pageNames[location.pathname] || 'Dashboard';

  return (
    <header className="header">
      <div className="header-left">
        <h2>{pageName}</h2>
      </div>

      <div className="header-right">
        <div className="live-indicator">
          <div className="live-dot" />
          <span>LIVE</span>
        </div>

        <div className="header-search">
          <Search size={16} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
          <input type="text" placeholder="Search cameras, alerts..." />
        </div>

        <button className="header-btn" title="Notifications" id="notifications-btn">
          <Bell size={18} />
          <div className="notif-dot" />
        </button>

        <button
          className="header-btn"
          title={connected ? 'Connected' : 'Disconnected'}
          style={{ color: connected ? 'var(--accent-emerald)' : 'var(--accent-red)' }}
        >
          {connected ? <Wifi size={18} /> : <WifiOff size={18} />}
        </button>
      </div>
    </header>
  );
}
