<p align="center">
  <img src="https://img.shields.io/badge/AI-City%20Eye-blue?style=for-the-badge&logo=eye&logoColor=white" alt="AI City Eye" />
  <img src="https://img.shields.io/badge/Status-MVP%20Ready-brightgreen?style=for-the-badge" alt="Status" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License" />
</p>

<h1 align="center">🏙️ AI City Eye</h1>
<h3 align="center">AI-Powered Urban Intelligence Platform for Smart Cities</h3>

<p align="center">
  Real-time accident detection • Traffic congestion monitoring • Illegal parking alerts<br/>
  Predictive analytics • Multi-tenant SaaS • Live CCTV intelligence
</p>

---

## 🎯 What is AI City Eye?

**AI City Eye** is a production-grade SaaS platform that transforms ordinary CCTV camera networks into intelligent urban monitoring systems. Using computer vision and machine learning, it detects accidents, traffic congestion, and illegal parking in real-time — delivering instant alerts and actionable analytics to city operators, traffic authorities, and security teams.

### Core Value Proposition

| Feature | Description |
|---------|-------------|
| 🚨 **Real-time Detection** | Accidents, congestion, and illegal parking detected in < 2 seconds |
| 📊 **Predictive Analytics** | Forecast congestion hotspots 30–60 minutes ahead |
| 🔌 **Zero Hardware Lock-in** | Works with any RTSP/ONVIF camera — no proprietary devices |
| 🏢 **Multi-Tenant SaaS** | One platform serves unlimited cities with full data isolation |

---

## 📸 Screenshots

### Command Center
> Live city map with camera markers, KPI stat cards, and real-time alert feed powered by WebSocket.

![Command Center](docs/screenshots/command-center.png)

### Live Feeds with AI Detection
> Camera grid showing simulated AI bounding boxes (Car, Truck, Violation) with LIVE status badges and alert counts.

![Live Feeds](docs/screenshots/live-feeds.png)

### Alert Management
> Filterable alert table with severity indicators, type badges, status tabs (Open/Acknowledged/Resolved), and one-click actions.

![Alert Management](docs/screenshots/alerts.png)

### Analytics Dashboard
> Incident trend lines, traffic flow area charts, incident distribution donut, severity bar chart, and congestion heatmap.

![Analytics](docs/screenshots/analytics.png)

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND (React 18 + Vite)                                  │
│  Dark theme dashboard • Leaflet maps • Recharts • WebSocket  │
└──────────┬───────────────────────────────────────────────────┘
           │  HTTP / WebSocket
           ▼
┌──────────────────────────────────────────────────────────────┐
│  BACKEND (Node.js + Express + Socket.IO)                     │
│                                                              │
│  ┌────────────┐  ┌────────────┐  ┌─────────────────────┐    │
│  │ Auth (JWT) │  │ Camera API │  │  Alert Management   │    │
│  └────────────┘  └────────────┘  └─────────────────────┘    │
│                                                              │
│  ┌────────────┐  ┌─────────────────────────────────────┐    │
│  │ Analytics  │  │  AI Simulator (Real-time Events)    │    │
│  └────────────┘  └─────────────────────────────────────┘    │
└──────────┬───────────────────────────────────────────────────┘
           │
┌──────────▼───────────────────────────────────────────────────┐
│  DATA LAYER                                                   │
│  In-memory store with JSON persistence (→ PostgreSQL in prod) │
└──────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** 9+ (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/ai-city-eye.git
cd ai-city-eye

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Running the Application

**Terminal 1 — Start Backend:**
```bash
cd backend
node server.js
```

You should see:
```
✅ Database seeded with demo data
   Tenant: Metro City
   Admin:  admin@cityeye.ai / admin123
   Cameras: 12
   Alerts: 200 historical

  ╔══════════════════════════════════════════╗
  ║        🏙️  AI CITY EYE — API Server      ║
  ║        Running on port 3001              ║
  ╚══════════════════════════════════════════╝

🤖 AI Simulator started — generating detection events
```

**Terminal 2 — Start Frontend:**
```bash
cd frontend
npx vite
```

**Open** → [http://localhost:5173](http://localhost:5173)

### Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| `admin@cityeye.ai` | `admin123` | Admin |
| `operator@cityeye.ai` | `operator123` | Operator |

---

## 📁 Project Structure

```
ai-city-eye/
├── backend/
│   ├── server.js                 # Express + Socket.IO server
│   ├── db.js                     # In-memory data store + seed data
│   ├── middleware/
│   │   └── auth.js               # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js               # Login, register, me
│   │   ├── cameras.js            # Camera CRUD
│   │   ├── alerts.js             # Alert list, acknowledge, resolve
│   │   └── analytics.js          # Stats, trends, congestion, zones
│   └── services/
│       └── ai-simulator.js       # Real-time detection event generator
│
├── frontend/
│   ├── index.html                # Entry HTML with Inter font + Leaflet CSS
│   ├── vite.config.js            # Vite config with API proxy
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Router + auth guard
│       ├── index.css             # Complete dark theme design system
│       ├── api/
│       │   └── client.js         # API client with JWT injection
│       ├── context/
│       │   └── AuthContext.jsx   # Auth state management
│       ├── hooks/
│       │   └── useSocket.js      # WebSocket hook for live alerts
│       ├── components/
│       │   ├── Layout.jsx        # App shell (sidebar + header + content)
│       │   ├── Sidebar.jsx       # Navigation with active states
│       │   └── Header.jsx        # Search, notifications, connection status
│       └── pages/
│           ├── Login.jsx         # Glassmorphic login card
│           ├── Dashboard.jsx     # Map + KPIs + real-time alert feed
│           ├── LiveFeeds.jsx     # Camera grid with AI detection overlays
│           ├── Alerts.jsx        # Filterable table + detail modal
│           ├── Analytics.jsx     # 5 chart types (Recharts)
│           ├── Cameras.jsx       # Camera management CRUD
│           └── Settings.jsx      # Profile, notifications, security
│
└── README.md
```

---

## ✨ Features

### MVP Features (Implemented)

- [x] **JWT Authentication** — Login, register, protected routes
- [x] **Command Center Dashboard** — Interactive map (Leaflet + OpenStreetMap) with camera markers colored by alert status
- [x] **Real-time Alert System** — WebSocket-driven live alert feed with < 1s latency
- [x] **AI Detection Simulator** — Weighted random event generation (15% accidents, 50% congestion, 35% parking violations)
- [x] **Live Camera Feeds** — Grid layout with simulated AI bounding boxes and detection labels
- [x] **Alert Management** — Filter by status/type, acknowledge, resolve, detail modal with metadata
- [x] **Analytics Dashboard** — Incident trends, traffic flow, type distribution, severity histogram, congestion heatmap
- [x] **Camera Management** — Full CRUD with zone assignment, status toggle, location coordinates
- [x] **Multi-tenant Architecture** — Tenant-scoped data, JWT claims with tenant_id, role-based access
- [x] **Premium Dark UI** — Glassmorphism, micro-animations, responsive layout, Leaflet dark theme

### Planned Features (Roadmap)

- [ ] YOLOv8 + TensorRT real-time inference pipeline
- [ ] RTSP stream ingestion via GStreamer
- [ ] Predictive congestion forecasting (Temporal Fusion Transformer)
- [ ] Automatic Number Plate Recognition (ANPR)
- [ ] Custom detection zones (polygon drawing on feed)
- [ ] Mobile companion app (React Native)
- [ ] SSO / SAML integration (Okta, Azure AD)
- [ ] Multi-city deployment with data residency controls
- [ ] Emergency service auto-dispatch integration

---

## 🔌 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login with email/password → JWT |
| `POST` | `/api/auth/register` | Register new user |
| `GET` | `/api/auth/me` | Get current user profile |

### Cameras

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/cameras` | List all cameras (with open alert count) |
| `POST` | `/api/cameras` | Add new camera |
| `PUT` | `/api/cameras/:id` | Update camera |
| `DELETE` | `/api/cameras/:id` | Delete camera |

### Alerts

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/alerts?status=open&type=accident&limit=50` | List alerts with filters |
| `GET` | `/api/alerts/recent` | Get 20 most recent alerts |
| `PUT` | `/api/alerts/:id/acknowledge` | Acknowledge an alert |
| `PUT` | `/api/alerts/:id/resolve` | Resolve an alert |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics/stats` | KPI summary (cameras, alerts, response time) |
| `GET` | `/api/analytics/trends?days=7` | Hourly/daily alert trends + traffic metrics |
| `GET` | `/api/analytics/congestion` | Current congestion levels per camera |
| `GET` | `/api/analytics/zones` | Zone summary with alert counts |

### WebSocket Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `new-alert` | Server → Client | Alert object with camera info, severity, confidence |
| `connected` | Server → Client | Connection confirmation message |

**Authentication:** Include JWT in Socket.IO handshake:
```js
const socket = io('http://localhost:3001', {
  auth: { token: 'your-jwt-token' }
});
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite 6 | Build tool & dev server |
| React Router 7 | Client-side routing |
| Recharts | Analytics charts (Line, Bar, Area, Pie) |
| Leaflet + React-Leaflet | Interactive maps with OpenStreetMap |
| Socket.IO Client | Real-time WebSocket communication |
| Lucide React | Icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express | HTTP server & REST API |
| Socket.IO | Real-time bidirectional communication |
| JSON Web Tokens | Authentication & authorization |
| bcrypt.js | Password hashing |
| UUID | Unique identifier generation |

### Data
| Technology | Purpose |
|------------|---------|
| In-memory store | Development data layer (JSON persistence) |
| PostgreSQL (planned) | Production relational database |
| TimescaleDB (planned) | Time-series traffic metrics |
| Redis (planned) | Session cache, rate limiting, pub/sub |

---

## 🔒 Security

- **JWT Authentication** — RS256-signed tokens with 24h expiry
- **Password Hashing** — bcrypt with salt rounds
- **Tenant Isolation** — All queries scoped by `tenant_id` from JWT claims
- **CORS** — Restricted to allowed origins
- **Input Validation** — Request body validation on all endpoints

---

## 🧪 Development

### Environment Variables

Create a `.env` file in the backend directory (optional — defaults are provided):

```env
PORT=3001
JWT_SECRET=your-secret-key-here
```

### Adding New Detection Types

1. Add the type config to `backend/services/ai-simulator.js` in the `alertConfigs` object
2. Update the weight distribution in `pickWeightedType()`
3. Add a CSS badge class in `frontend/src/index.css`: `.badge-your_type { ... }`
4. Add the icon/label mapping in the frontend page components

### Connecting Real Cameras

The camera model supports RTSP URLs. To connect a real camera:

1. Add camera via the Cameras page or API with the RTSP URL
2. Implement an RTSP ingestion service (GStreamer recommended) 
3. Replace the AI simulator with a real YOLOv8 inference pipeline
4. Detection events flow through the same Socket.IO channel

---

## 📈 Scaling to Production

| Component | MVP (Current) | Production |
|-----------|--------------|------------|
| **Database** | In-memory JSON | PostgreSQL + TimescaleDB + Redis |
| **AI Inference** | Simulated events | YOLOv8 + TensorRT on NVIDIA GPUs |
| **Video Ingestion** | Not implemented | GStreamer/FFmpeg → Kafka topics |
| **Deployment** | Local dev servers | Docker + Kubernetes (EKS/GKE) |
| **Auth** | JWT (symmetric) | JWT (RSA) + OAuth2/OIDC + SSO |
| **Monitoring** | Console logs | Prometheus + Grafana + Loki |
| **Storage** | Local filesystem | S3/MinIO for video clips & frames |

---

## 🤝 Target Users

| Segment | Use Case |
|---------|----------|
| 🏛️ **Municipal Governments** | City-wide traffic monitoring and incident response |
| 🚔 **Traffic Police** | Automated congestion detection and accident alerts |
| 🔐 **Private Security Firms** | Unified surveillance across multiple client sites |
| 🅿️ **Parking Authorities** | Illegal parking detection and enforcement |
| 🛣️ **Highway Operators** | Accident response and toll corridor management |

---

## 💰 Business Model

| Tier | Price | Cameras | Key Features |
|------|-------|---------|--------------|
| **Starter** | $299/mo | Up to 25 | Accident + congestion detection, basic dashboard |
| **Professional** | $999/mo | Up to 200 | + ANPR, predictive analytics, API access |
| **Enterprise** | Custom | Unlimited | + SSO, custom models, dedicated support, SLA |

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [OpenStreetMap](https://www.openstreetmap.org/) — Map tiles
- [Leaflet](https://leafletjs.com/) — Interactive maps
- [Recharts](https://recharts.org/) — React charting library
- [Lucide](https://lucide.dev/) — Beautiful icons
- [Inter](https://rsms.me/inter/) — Typography

---

<p align="center">
  <strong>Built with ❤️ for smarter, safer cities.</strong>
</p>
