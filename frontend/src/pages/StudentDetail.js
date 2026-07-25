import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

const avatarColor = (n) => {
  const c = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2'];
  return c[(n?.charCodeAt(0) || 0) % c.length];
};

const InfoRow = ({ label, value }) => (
  <div style={{ display: 'flex', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
    <span style={{ width: '160px', color: 'var(--text-muted)', fontSize: '13px', flexShrink: 0 }}>{label}</span>
    <span style={{ fontWeight: '500', fontSize: '14px' }}>{value || '—'}</span>
  </div>
);

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [tab, setTab] = useState('info');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/students/${id}`),
      api.get(`/students/${id}/grades`),
      api.get(`/attendance/summary/${id}`)
    ]).then(([sRes, gRes, aRes]) => {
      setStudent(sRes.data.data);
      setGrades(gRes.data.data);
      setAttendance(aRes.data.data);
    }).catch(() => toast.error('Failed to load student'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>;
  if (!student) return <div className="empty-state"><h3>Student not found</h3><Link to="/students" className="btn btn-primary" style={{marginTop:'12px'}}>Back to Students</Link></div>;

  const totalCredits = grades.reduce((s, g) => s + (g.course?.credits || 0), 0);
  const weightedGP = grades.reduce((s, g) => s + (g.gradePoints * (g.course?.credits || 0)), 0);
  const cgpa = totalCredits > 0 ? (weightedGP / totalCredits).toFixed(2) : '0.00';

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/students">Students</Link> <span>›</span>
        <span>{student.firstName} {student.lastName}</span>
      </div>

      {/* Profile Header */}
      <div className="card" style={{ marginBottom: '20px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div className="avatar" style={{
            width: '80px', height: '80px', fontSize: '28px', flexShrink: 0,
            background: `linear-gradient(135deg, ${avatarColor(student.firstName)}, ${avatarColor(student.lastName)})`
          }}>
            {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700' }}>{student.firstName} {student.lastName}</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
              <span style={{ fontFamily: 'monospace', color: 'var(--primary)', fontWeight: '600' }}>{student.studentId}</span>
              <span className={`badge badge-${student.status === 'Active' ? 'success' : 'danger'}`}>{student.status}</span>
              <span className="badge badge-info">{student.program}</span>
              <span className="badge badge-secondary">{student.department}</span>
            </div>
            <div style={{ display: 'flex', gap: '20px', marginTop: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>📧 {student.email}</span>
              {student.phone && <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>📱 {student.phone}</span>}
              {student.semester && <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>📚 Semester {student.semester}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '20px', textAlign: 'center' }}>
            <div style={{ padding: '12px 20px', background: 'var(--primary-light)', borderRadius: 'var(--radius)', minWidth: '80px' }}>
              <div style={{ fontSize: '22px', fontWeight: '700', color: 'var(--primary)' }}>{cgpa}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>CGPA</div>
            </div>
            <div style={{ padding: '12px 20px', background: '#f0fdf4', borderRadius: 'var(--radius)', minWidth: '80px' }}>
              <div style={{ fontSize: '22px', fontWeight: '700', color: '#059669' }}>{grades.length}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Courses</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-outline" onClick={() => navigate(`/students/${id}/edit`)}>✏️ Edit</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['info','grades','attendance'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'info' ? '👤 Info' : t === 'grades' ? '📊 Grades' : '📅 Attendance'}
          </button>
        ))}
      </div>

      {/* Info Tab */}
      {tab === 'info' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div className="card-header"><h3>Personal Details</h3></div>
            <div className="card-body">
              <InfoRow label="Full Name" value={`${student.firstName} ${student.lastName}`} />
              <InfoRow label="Email" value={student.email} />
              <InfoRow label="Phone" value={student.phone} />
              <InfoRow label="Date of Birth" value={student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : null} />
              <InfoRow label="Gender" value={student.gender} />
              <InfoRow label="Blood Group" value={student.bloodGroup} />
              <InfoRow label="Guardian" value={student.guardianName} />
              <InfoRow label="Guardian Phone" value={student.guardianPhone} />
            </div>
          </div>
          <div>
            <div className="card" style={{ marginBottom: '16px' }}>
              <div className="card-header"><h3>Academic Details</h3></div>
              <div className="card-body">
                <InfoRow label="Student ID" value={student.studentId} />
                <InfoRow label="Department" value={student.department} />
                <InfoRow label="Program" value={student.program} />
                <InfoRow label="Semester" value={student.semester} />
                <InfoRow label="Year" value={student.year} />
                <InfoRow label="Status" value={student.status} />
                <InfoRow label="GPA" value={student.gpa} />
                <InfoRow label="Enrolled" value={new Date(student.enrollmentDate || student.createdAt).toLocaleDateString()} />
              </div>
            </div>
            {student.address?.city && (
              <div className="card">
                <div className="card-header"><h3>Address</h3></div>
                <div className="card-body">
                  <InfoRow label="Street" value={student.address.street} />
                  <InfoRow label="City" value={student.address.city} />
                  <InfoRow label="State" value={student.address.state} />
                  <InfoRow label="ZIP" value={student.address.zipCode} />
                  <InfoRow label="Country" value={student.address.country} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grades Tab */}
      {tab === 'grades' && (
        <div className="card">
          <div className="card-header">
            <h3>Academic Grades</h3>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>CGPA: <strong style={{ color: 'var(--primary)' }}>{cgpa}</strong></span>
          </div>
          <div className="table-wrapper">
            {grades.length === 0 ? (
              <div className="empty-state"><h3>No grades recorded yet</h3></div>
            ) : (
              <table>
                <thead>
                  <tr><th>Course</th><th>Code</th><th>Credits</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th><th>Points</th></tr>
                </thead>
                <tbody>
                  {grades.map(g => (
                    <tr key={g._id}>
                      <td style={{ fontWeight: '500' }}>{g.course?.courseName}</td>
                      <td><span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-muted)' }}>{g.course?.courseCode}</span></td>
                      <td style={{ textAlign: 'center' }}>{g.course?.credits}</td>
                      <td style={{ textAlign: 'center' }}>{g.marks?.internal}</td>
                      <td style={{ textAlign: 'center' }}>{g.marks?.external}</td>
                      <td style={{ textAlign: 'center', fontWeight: '600' }}>{g.marks?.total}</td>
                      <td>
                        <span className={`badge ${g.grade === 'F' ? 'badge-danger' : g.grade === 'O' || g.grade === 'A+' ? 'badge-success' : 'badge-info'}`}>
                          {g.grade}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: '600', color: g.gradePoints >= 8 ? 'var(--success)' : g.gradePoints >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
                        {g.gradePoints}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {tab === 'attendance' && (
        <div className="card">
          <div className="card-header"><h3>Attendance Summary</h3></div>
          <div className="table-wrapper">
            {attendance.length === 0 ? (
              <div className="empty-state"><h3>No attendance records yet</h3></div>
            ) : (
              <table>
                <thead>
                  <tr><th>Course</th><th>Total Classes</th><th>Present</th><th>Absent</th><th>Late</th><th>Percentage</th></tr>
                </thead>
                <tbody>
                  {attendance.map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: '500' }}>{a.course?.courseName} <span style={{ fontSize:'12px', color:'var(--text-muted)' }}>({a.course?.courseCode})</span></td>
                      <td style={{ textAlign: 'center' }}>{a.total}</td>
                      <td style={{ textAlign: 'center', color: 'var(--success)', fontWeight: '600' }}>{a.present}</td>
                      <td style={{ textAlign: 'center', color: 'var(--danger)', fontWeight: '600' }}>{a.absent}</td>
                      <td style={{ textAlign: 'center', color: 'var(--warning)', fontWeight: '600' }}>{a.late}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ flex: 1, height: '8px', background: 'var(--bg)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', borderRadius: '4px',
                              width: `${a.percentage}%`,
                              background: a.percentage >= 75 ? 'var(--success)' : a.percentage >= 50 ? 'var(--warning)' : 'var(--danger)'
                            }} />
                          </div>
                          <span style={{ fontWeight: '600', fontSize: '13px', minWidth: '36px',
                            color: a.percentage >= 75 ? 'var(--success)' : a.percentage >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                            {a.percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDetail;
