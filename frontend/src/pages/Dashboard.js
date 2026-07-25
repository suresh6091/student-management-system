import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js';
import api from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

const COLORS = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2','#db2777','#65a30d'];

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: `${color}18` }}>
      <span style={{ fontSize: '22px' }}>{icon}</span>
    </div>
    <div className="stat-info">
      <h3 style={{ color }}>{value}</h3>
      <p>{label}</p>
      {sub && <p style={{ fontSize: '11px', color: '#059669', marginTop: '2px' }}>{sub}</p>}
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
      <div className="spinner" />
    </div>
  );

  if (!stats) return <div className="empty-state"><h3>Could not load dashboard data</h3></div>;

  const deptChartData = {
    labels: stats.deptDistribution.map(d => d._id || 'Unknown'),
    datasets: [{
      label: 'Students',
      data: stats.deptDistribution.map(d => d.count),
      backgroundColor: COLORS,
      borderRadius: 6,
    }]
  };

  const statusChartData = {
    labels: stats.statusDistribution.map(d => d._id),
    datasets: [{
      data: stats.statusDistribution.map(d => d.count),
      backgroundColor: ['#059669','#dc2626','#7c3aed','#d97706','#0891b2'],
      borderWidth: 0,
    }]
  };

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const enrollmentData = {
    labels: stats.monthlyEnrollments.map(m => `${monthNames[m._id.month - 1]} ${m._id.year}`),
    datasets: [{
      label: 'New Enrollments',
      data: stats.monthlyEnrollments.map(m => m.count),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#2563eb',
    }]
  };

  const gradeData = {
    labels: stats.gradeDistribution.map(g => g._id),
    datasets: [{
      label: 'Count',
      data: stats.gradeDistribution.map(g => g.count),
      backgroundColor: COLORS,
      borderRadius: 6,
    }]
  };

  const chartOpts = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } } };
  const donutOpts = { responsive: true, plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 12 } } } }, cutout: '65%' };

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="🎓" label="Total Students" value={stats.totalStudents} color="#2563eb" sub={`${stats.activeStudents} active`} />
        <StatCard icon="✅" label="Active Students" value={stats.activeStudents} color="#059669" />
        <StatCard icon="📖" label="Total Courses" value={stats.totalCourses} color="#7c3aed" sub={`${stats.activeCourses} active`} />
        <StatCard icon="🏫" label="Active Courses" value={stats.activeCourses} color="#d97706" />
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><h3>Department Distribution</h3></div>
          <div className="card-body">
            {stats.deptDistribution.length > 0
              ? <Bar data={deptChartData} options={chartOpts} height={180} />
              : <div className="empty-state" style={{ padding: '40px' }}><p>No data yet</p></div>}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Student Status</h3></div>
          <div className="card-body" style={{ display: 'flex', justifyContent: 'center' }}>
            {stats.statusDistribution.length > 0
              ? <Doughnut data={statusChartData} options={donutOpts} height={200} />
              : <div className="empty-state" style={{ padding: '40px' }}><p>No data yet</p></div>}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><h3>Monthly Enrollments</h3></div>
          <div className="card-body">
            {stats.monthlyEnrollments.length > 0
              ? <Line data={enrollmentData} options={{ ...chartOpts, plugins: { legend: { display: false } } }} height={160} />
              : <div className="empty-state" style={{ padding: '40px' }}><p>No enrollment data yet</p></div>}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Grade Distribution</h3></div>
          <div className="card-body">
            {stats.gradeDistribution.length > 0
              ? <Bar data={gradeData} options={chartOpts} height={160} />
              : <div className="empty-state" style={{ padding: '40px' }}><p>No grade data yet</p></div>}
          </div>
        </div>
      </div>

      {/* Recent Students */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Students</h3>
          <Link to="/students" className="btn btn-outline btn-sm">View All</Link>
        </div>
        <div className="table-wrapper">
          {stats.recentStudents.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Program</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentStudents.map(s => (
                  <tr key={s._id}>
                    <td><span style={{ fontFamily: 'monospace', color: 'var(--primary)', fontWeight: '600' }}>{s.studentId}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', width: '32px', height: '32px', fontSize: '12px' }}>
                          {s.firstName?.charAt(0)}
                        </div>
                        {s.firstName} {s.lastName}
                      </div>
                    </td>
                    <td>{s.department}</td>
                    <td>{s.program}</td>
                    <td>
                      <span className={`badge badge-${s.status === 'Active' ? 'success' : s.status === 'Graduated' ? 'info' : 'danger'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <h3>No students yet</h3>
              <p>Add your first student to get started</p>
              <Link to="/students/add" className="btn btn-primary" style={{ marginTop: '12px' }}>Add Student</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
