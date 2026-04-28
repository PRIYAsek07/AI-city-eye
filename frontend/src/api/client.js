const API_BASE = 'http://localhost:3001';

class ApiClient {
  constructor() {
    this.baseUrl = API_BASE;
  }

  getToken() {
    return localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  }

  get(endpoint) {
    return this.request(endpoint);
  }

  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) });
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Auth
  login(email, password) {
    return this.post('/api/auth/login', { email, password });
  }

  register(email, password, name) {
    return this.post('/api/auth/register', { email, password, name });
  }

  getMe() {
    return this.get('/api/auth/me');
  }

  // Cameras
  getCameras() {
    return this.get('/api/cameras');
  }

  createCamera(data) {
    return this.post('/api/cameras', data);
  }

  updateCamera(id, data) {
    return this.put(`/api/cameras/${id}`, data);
  }

  deleteCamera(id) {
    return this.delete(`/api/cameras/${id}`);
  }

  // Alerts
  getAlerts(params = {}) {
    const searchParams = new URLSearchParams(params).toString();
    return this.get(`/api/alerts?${searchParams}`);
  }

  getRecentAlerts() {
    return this.get('/api/alerts/recent');
  }

  acknowledgeAlert(id) {
    return this.put(`/api/alerts/${id}/acknowledge`);
  }

  resolveAlert(id) {
    return this.put(`/api/alerts/${id}/resolve`);
  }

  // Analytics
  getStats() {
    return this.get('/api/analytics/stats');
  }

  getTrends(days = 7) {
    return this.get(`/api/analytics/trends?days=${days}`);
  }

  getCongestion() {
    return this.get('/api/analytics/congestion');
  }

  getZones() {
    return this.get('/api/analytics/zones');
  }
}

const api = new ApiClient();
export default api;
