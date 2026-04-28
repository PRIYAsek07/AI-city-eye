const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.findOne('users', { email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = bcrypt.compareSync(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, tenant_id: user.tenant_id },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const existing = db.findOne('users', { email });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const tenant = db.findAll('tenants')[0];
    if (!tenant) return res.status(500).json({ error: 'No tenant available' });

    const { v4: uuidv4 } = require('uuid');
    const user = {
      id: uuidv4(),
      tenant_id: tenant.id,
      email,
      password_hash: bcrypt.hashSync(password, 10),
      name,
      role: 'viewer',
      created_at: new Date().toISOString(),
    };
    db.insert('users', user);

    const token = generateToken(user);
    res.status(201).json({ token, user: { id: user.id, email, name, role: 'viewer', tenant_id: tenant.id } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  try {
    const user = db.findOne('users', { id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const tenant = db.findOne('tenants', { id: user.tenant_id });
    res.json({
      id: user.id, tenant_id: user.tenant_id, email: user.email,
      name: user.name, role: user.role, created_at: user.created_at,
      tenant: tenant ? { id: tenant.id, name: tenant.name, slug: tenant.slug, plan: tenant.plan } : null,
    });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
