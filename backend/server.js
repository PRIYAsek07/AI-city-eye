const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

// Load database (auto-seeds on first run)
const db = require('./db');

const { authMiddleware, JWT_SECRET } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const cameraRoutes = require('./routes/cameras');
const alertRoutes = require('./routes/alerts');
const analyticsRoutes = require('./routes/analytics');
const { startSimulator } = require('./services/ai-simulator');

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (!req.url.includes('/health')) {
      console.log(`${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
    }
  });
  next();
});

// Health check (no auth)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'ai-city-eye-api' });
});

// Auth routes (login/register don't need auth)
app.use('/api/auth', (req, res, next) => {
  if (req.method === 'POST') return next(); // login/register are public
  authMiddleware(req, res, next);
}, authRoutes);

// Protected routes
app.use('/api/cameras', authMiddleware, cameraRoutes);
app.use('/api/alerts', authMiddleware, alertRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);

// Socket.IO authentication
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication required'));

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.user = decoded;
    socket.tenantId = decoded.tenant_id;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.user.email} (tenant: ${socket.tenantId})`);
  
  // Join tenant room for scoped broadcasting
  socket.join(`tenant:${socket.tenantId}`);

  // Send initial status
  socket.emit('connected', { message: 'Connected to AI City Eye real-time feed' });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.user.email}`);
  });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║        🏙️  AI CITY EYE — API Server      ║');
  console.log(`  ║        Running on port ${PORT}              ║`);
  console.log('  ╠══════════════════════════════════════════╣');
  console.log('  ║  Health:  http://localhost:' + PORT + '/api/health ║');
  console.log('  ║  Login:   admin@cityeye.ai / admin123   ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');

  // Start AI detection simulator
  startSimulator(io);
});

module.exports = { app, server, io };
