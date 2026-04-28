import { useState, useEffect } from 'react';
import { Camera, Video, Maximize2, Wifi } from 'lucide-react';
import api from '../api/client';

const feedColors = [
  { bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)', accent: '#3b82f6' },
  { bg: 'linear-gradient(135deg, #0f172a 0%, #1a1a2e 50%, #0f172a 100%)', accent: '#8b5cf6' },
  { bg: 'linear-gradient(135deg, #0f172a 0%, #162032 50%, #0f172a 100%)', accent: '#06b6d4' },
  { bg: 'linear-gradient(135deg, #0f172a 0%, #1c1917 50%, #0f172a 100%)', accent: '#f59e0b' },
];

function SimulatedDetections({ cameraType, accent }) {
  // Simulate detection bounding boxes
  const boxes = [];
  const seed = Math.random();
  
  if (cameraType === 'traffic') {
    boxes.push(
      { left: 15 + seed * 10, top: 40, w: 12, h: 16, color: '#10b981', label: 'Car' },
      { left: 45 + seed * 5, top: 38, w: 14, h: 18, color: '#10b981', label: 'Car' },
      { left: 70, top: 42, w: 10, h: 14, color: '#f59e0b', label: 'Truck' },
    );
  } else if (cameraType === 'parking') {
    boxes.push(
      { left: 20, top: 35, w: 10, h: 14, color: '#ef4444', label: 'Violation' },
      { left: 50, top: 36, w: 10, h: 14, color: '#10b981', label: 'Car' },
    );
  } else {
    boxes.push(
      { left: 30, top: 50, w: 6, h: 12, color: '#3b82f6', label: 'Person' },
      { left: 55, top: 48, w: 6, h: 12, color: '#3b82f6', label: 'Person' },
    );
  }

  return (
    <>
      {boxes.map((box, i) => (
        <div
          key={i}
          className="feed-detection-box"
          style={{
            left: `${box.left}%`,
            top: `${box.top}%`,
            width: `${box.w}%`,
            height: `${box.h}%`,
            borderColor: box.color,
          }}
        >
          <span style={{
            position: 'absolute',
            top: -18,
            left: 0,
            fontSize: 9,
            background: box.color,
            color: 'white',
            padding: '1px 4px',
            borderRadius: 3,
            whiteSpace: 'nowrap',
            fontWeight: 600,
          }}>
            {box.label}
          </span>
        </div>
      ))}
    </>
  );
}

export default function LiveFeeds() {
  const [cameras, setCameras] = useState([]);
  const [layout, setLayout] = useState('grid');

  useEffect(() => {
    api.getCameras().then(setCameras).catch(console.error);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Feeds</h1>
          <p className="page-subtitle">{cameras.filter(c => c.status === 'active').length} cameras streaming</p>
        </div>
        <div className="flex gap-2">
          <button
            className={`filter-tab ${layout === 'grid' ? 'active' : ''}`}
            onClick={() => setLayout('grid')}
          >
            2×2 Grid
          </button>
          <button
            className={`filter-tab ${layout === 'large' ? 'active' : ''}`}
            onClick={() => setLayout('large')}
          >
            Large View
          </button>
        </div>
      </div>

      <div
        className="feeds-grid"
        style={layout === 'large' ? { gridTemplateColumns: '1fr' } : undefined}
      >
        {cameras.map((camera, index) => {
          const colorTheme = feedColors[index % feedColors.length];
          const isActive = camera.status === 'active';

          return (
            <div key={camera.id} className="feed-card" id={`feed-${camera.id}`}>
              <div className="feed-viewport" style={{ background: colorTheme.bg }}>
                {/* Simulated feed placeholder */}
                <div className="feed-placeholder">
                  <Video size={40} className="cam-icon" style={{ color: colorTheme.accent, opacity: 0.3 }} />
                  <span className="cam-label">{isActive ? 'AI Processing Active' : 'Camera Offline'}</span>
                </div>

                {/* Detection overlays */}
                {isActive && <SimulatedDetections cameraType={camera.type} accent={colorTheme.accent} />}

                {/* Top overlay */}
                <div className="feed-overlay">
                  <div className={`feed-overlay-tag ${isActive ? 'live' : ''}`}>
                    <div style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: isActive ? '#fff' : '#ef4444',
                      animation: isActive ? 'live-pulse 1.5s ease-in-out infinite' : 'none',
                    }} />
                    {isActive ? 'LIVE' : 'OFFLINE'}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-icon" style={{ width: 28, height: 28, background: 'rgba(0,0,0,0.4)', color: 'white' }}>
                      <Maximize2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Bottom overlay */}
                <div className="feed-bottom">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>
                      {new Date().toLocaleTimeString()}
                    </span>
                    {camera.open_alerts > 0 && (
                      <span style={{
                        fontSize: 10,
                        background: 'rgba(239,68,68,0.9)',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: 20,
                        fontWeight: 600,
                      }}>
                        {camera.open_alerts} Alert{camera.open_alerts > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="feed-info">
                <div className="feed-info-left">
                  <span className="feed-info-label">{camera.label}</span>
                  <span className="feed-info-zone">{camera.zone}</span>
                </div>
                <span className={`badge badge-${camera.status}`}>{camera.status}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
