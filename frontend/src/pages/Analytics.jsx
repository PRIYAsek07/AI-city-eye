import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, BarChart3, Activity, Clock } from 'lucide-react';
import api from '../api/client';

const COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#10b981'];

const chartTooltipStyle = {
  contentStyle: {
    background: '#1a2035',
    border: '1px solid rgba(148,163,184,0.1)',
    borderRadius: 10,
    color: '#f1f5f9',
    fontSize: 12,
  },
  labelStyle: { color: '#94a3b8' },
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState(null);
  const [days, setDays] = useState(7);

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
    api.getTrends(days).then(setTrends).catch(console.error);
  }, [days]);

  // Process daily alerts for line chart
  const dailyData = [];
  if (trends?.daily_alerts) {
    const byDay = {};
    trends.daily_alerts.forEach(({ day, type, count }) => {
      if (!byDay[day]) byDay[day] = { day: day.substring(5) };
      byDay[day][type] = count;
    });
    dailyData.push(...Object.values(byDay));
  }

  // Process traffic trends for area chart
  const trafficData = [];
  if (trends?.traffic_trends) {
    trends.traffic_trends.forEach((row) => {
      trafficData.push({
        time: row.hour.substring(11, 16),
        vehicles: Math.round(row.avg_vehicles || 0),
        speed: Math.round(row.avg_speed || 0),
        congestion: row.avg_congestion || 0,
      });
    });
  }

  // Pie chart data from stats
  const pieData = stats?.incidents_by_type?.map((item) => ({
    name: item.type.replace('_', ' '),
    value: item.count,
  })) || [];

  // Severity bar data
  const severityData = stats?.incidents_by_severity?.map((item) => ({
    severity: `Level ${item.severity}`,
    count: item.count,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="page-subtitle">Insights from {stats?.total_cameras || 0} cameras over {days} days</p>
        </div>
        <div className="flex gap-2">
          {[1, 3, 7, 14].map(d => (
            <button
              key={d}
              className={`filter-tab ${days === d ? 'active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Incident Trend Line Chart */}
      <div className="charts-grid">
        <div className="chart-card full-width">
          <div className="card-header">
            <div className="card-title"><TrendingUp size={16} /> Incident Trends</div>
            <span className="card-subtitle">Daily incidents by type</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyData}>
              <CartesianGrid stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip {...chartTooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="accident" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Accidents" />
              <Line type="monotone" dataKey="congestion" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Congestion" />
              <Line type="monotone" dataKey="illegal_parking" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} name="Illegal Parking" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Flow Area Chart */}
        <div className="chart-card">
          <div className="card-header">
            <div className="card-title"><Activity size={16} /> Traffic Flow</div>
            <span className="card-subtitle">Vehicle count & speed</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trafficData.slice(-48)}>
              <CartesianGrid stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} interval={5} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip {...chartTooltipStyle} />
              <Area type="monotone" dataKey="vehicles" stroke="#3b82f6" fill="rgba(59,130,246,0.15)" strokeWidth={2} name="Vehicles" />
              <Area type="monotone" dataKey="speed" stroke="#10b981" fill="rgba(16,185,129,0.1)" strokeWidth={2} name="Avg Speed (km/h)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Incident Type Pie Chart */}
        <div className="chart-card">
          <div className="card-header">
            <div className="card-title"><BarChart3 size={16} /> Incident Distribution</div>
            <span className="card-subtitle">By type (7 days)</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip {...chartTooltipStyle} />
              <Legend
                formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12, textTransform: 'capitalize' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Bar Chart */}
        <div className="chart-card">
          <div className="card-header">
            <div className="card-title"><Clock size={16} /> Severity Distribution</div>
            <span className="card-subtitle">Alert count by severity level</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={severityData}>
              <CartesianGrid stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="severity" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="count" fill="url(#severityGradient)" radius={[4, 4, 0, 0]} name="Alerts" />
              <defs>
                <linearGradient id="severityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Congestion Trend */}
        <div className="chart-card">
          <div className="card-header">
            <div className="card-title"><Activity size={16} style={{ color: 'var(--accent-amber)' }} /> Congestion Heatmap</div>
            <span className="card-subtitle">Average congestion level over time</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trafficData.slice(-48)}>
              <CartesianGrid stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} interval={5} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 3]} ticks={[0, 1, 2, 3]} />
              <Tooltip {...chartTooltipStyle} />
              <Area
                type="monotone"
                dataKey="congestion"
                stroke="#f59e0b"
                fill="rgba(245,158,11,0.15)"
                strokeWidth={2}
                name="Congestion Level"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
