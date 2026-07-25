import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const STATUS_COLORS = { Present: 'badge-success', Absent: 'badge-danger', Late: 'badge-warning', Excused: 'badge-info' };

const Attendance = () => {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('records');

  // Filters
  const [filterStudent, setFilterStudent] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Bulk mark
  const [bulkCourse, setBulkCourse] = useState('');
  const [bulkDate, setBulkDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkRecords, setBulkRecords] = useState([]);
  const [loadingBulk, setLoadingBulk] = useState(false);
  const [savingBulk, setSavingBulk] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStudent) params.append('student', filterStudent);
      if (filterCourse) params.append('course', filterCourse);
      if (filterDate) params.append('date', filterDate);
      const res = await api.get(`/attendance?${params}`);
      setRecords(res.data.data);
    } catch { toast.error('Failed to load attendance'); }
    finally { setLoading(false); }
  }, [filterStudent, filterCourse, filterDate]);

  useEffect(() => {
    Promise.all([api.get('/students?limit=200'), api.get('/courses')])
      .then(([sRes, cRes]) => { setStudents(sRes.data.data); setCourses(cRes.data.data); });
  }, []);

  useEffect(() => { if (tab === 'records') fetchRecords(); }, [tab, fetchRecords]);

  // Load students for bulk marking
  const loadBulkStudents = async () => {
    if (!bulkCourse) return toast.error('Select a course first');
    setLoadingBulk(true);
    try {
      const course = await api.get(`/courses/${bulkCourse}`);
      const enrolled = course.data.data.enrolledStudents || [];
      let studs = enrolled;
      if (!studs.length) studs = students; // fallback: show all
      setBulkRecords(studs.map(s => ({
        student: s._id || s,
        studentName: `${s.firstName || ''} ${s.lastName || ''}`.trim() || 'Student',
        studentId: s.studentId || '',
        status: 'Present',
        course: bulkCourse,
        date: bulkDate
      })));
    } catch { toast.error('Failed to load students'); }
    finally { setLoadingBulk(false); }
  };

  const updateBulkStatus = (idx, status) => {
    setBulkRecords(r => r.map((rec, i) => i === idx ? { ...rec, status } : rec));
  };

  const saveBulk = async () => {
    if (!bulkRecords.length) return toast.error('No students to mark');
    setSavingBulk(true);
    try {
      const payload = bulkRecords.map(r => ({ student: r.student, course: r.course, date: r.date, status: r.status }));
      await api.post('/attendance/bulk', { records: payload });
      toast.success(`Attendance marked for ${bulkRecords.length} students!`);
      setBulkRecords([]);
      setBulkCourse('');
    } catch { toast.error('Failed to save attendance'); }
    finally { setSavingBulk(false); }
  };

  const statusCount = (status) => records.filter(r => r.status === status).length;

  return (
    <div>
      <div className="page-header">
        <div><h1>Attendance</h1><p>{records.length} records</p></div>
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        {['Present','Absent','Late','Excused'].map(s => (
          <div className="stat-card" key={s}>
            <div className="stat-icon" style={{ background: s === 'Present' ? '#d1fae5' : s === 'Absent' ? '#fee2e2' : s === 'Late' ? '#fef3c7' : '#e0f2fe' }}>
              <span>{s === 'Present' ? '✅' : s === 'Absent' ? '❌' : s === 'Late' ? '⏰' : '📋'}</span>
            </div>
            <div className="stat-info">
              <h3>{tab === 'records' ? statusCount(s) : '—'}</h3>
              <p>{s}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="tabs">
        <button className={`tab-btn${tab === 'records' ? ' active' : ''}`} onClick={() => setTab('records')}>📋 View Records</button>
        <button className={`tab-btn${tab === 'mark' ? ' active' : ''}`} onClick={() => setTab('mark')}>✏️ Mark Attendance</button>
      </div>

      {/* Records Tab */}
      {tab === 'records' && (
        <div className="card">
          <div className="card-body" style={{ paddingBottom: 0, borderBottom: '1px solid var(--border)' }}>
            <div className="filter-bar">
              <select className="form-control" style={{ minWidth: '200px' }} value={filterStudent} onChange={e => setFilterStudent(e.target.value)}>
                <option value="">All Students</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
              </select>
              <select className="form-control" style={{ minWidth: '180px' }} value={filterCourse} onChange={e => setFilterCourse(e.target.value)}>
                <option value="">All Courses</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.courseName}</option>)}
              </select>
              <input type="date" className="form-control" style={{ width: '160px' }} value={filterDate} onChange={e => setFilterDate(e.target.value)} />
              {(filterStudent || filterCourse || filterDate) && (
                <button className="btn btn-secondary" onClick={() => { setFilterStudent(''); setFilterCourse(''); setFilterDate(''); }}>Clear</button>
              )}
            </div>
          </div>

          <div className="table-wrapper">
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
            ) : records.length === 0 ? (
              <div className="empty-state">
                <h3>No attendance records found</h3>
                <p>Use the Mark Attendance tab to record attendance</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th><th>Remarks</th></tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r._id}>
                      <td>
                        <div style={{ fontWeight: '500' }}>{r.student?.firstName} {r.student?.lastName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.student?.studentId}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '13px' }}>{r.course?.courseName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{r.course?.courseCode}</div>
                      </td>
                      <td style={{ fontSize: '13px' }}>{new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                      <td><span className={`badge ${STATUS_COLORS[r.status]}`}>{r.status}</span></td>
                      <td style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{r.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Bulk Mark Tab */}
      {tab === 'mark' && (
        <div className="card">
          <div className="card-header"><h3>Mark Attendance</h3></div>
          <div className="card-body">
            <div className="form-grid" style={{ marginBottom: '20px' }}>
              <div className="form-group">
                <label className="form-label">Course *</label>
                <select className="form-control" value={bulkCourse} onChange={e => { setBulkCourse(e.target.value); setBulkRecords([]); }}>
                  <option value="">Select Course</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-control" value={bulkDate} onChange={e => { setBulkDate(e.target.value); setBulkRecords([]); }} />
              </div>
            </div>
            <button className="btn btn-secondary" onClick={loadBulkStudents} disabled={loadingBulk || !bulkCourse}>
              {loadingBulk ? 'Loading…' : 'Load Students'}
            </button>
          </div>

          {bulkRecords.length > 0 && (
            <>
              <div style={{ padding: '0 24px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{bulkRecords.length} students</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-sm" style={{ background: '#d1fae5', color: '#065f46', border: 'none', cursor: 'pointer' }}
                    onClick={() => setBulkRecords(r => r.map(s => ({ ...s, status: 'Present' })))}>All Present</button>
                  <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b', border: 'none', cursor: 'pointer' }}
                    onClick={() => setBulkRecords(r => r.map(s => ({ ...s, status: 'Absent' })))}>All Absent</button>
                </div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>#</th><th>Student</th><th>ID</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {bulkRecords.map((r, i) => (
                      <tr key={i}>
                        <td style={{ color: 'var(--text-muted)', width: '40px' }}>{i + 1}</td>
                        <td style={{ fontWeight: '500' }}>{r.studentName}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '13px', color: 'var(--primary)' }}>{r.studentId}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {['Present','Absent','Late','Excused'].map(s => (
                              <button key={s} type="button"
                                onClick={() => updateBulkStatus(i, s)}
                                style={{
                                  padding: '4px 12px', borderRadius: '20px', border: '1px solid',
                                  cursor: 'pointer', fontSize: '12px', fontWeight: '500', transition: 'all 0.2s',
                                  borderColor: r.status === s ? (s === 'Present' ? '#059669' : s === 'Absent' ? '#dc2626' : s === 'Late' ? '#d97706' : '#0891b2') : 'var(--border)',
                                  background: r.status === s ? (s === 'Present' ? '#d1fae5' : s === 'Absent' ? '#fee2e2' : s === 'Late' ? '#fef3c7' : '#e0f2fe') : 'transparent',
                                  color: r.status === s ? (s === 'Present' ? '#065f46' : s === 'Absent' ? '#991b1b' : s === 'Late' ? '#92400e' : '#0c4a6e') : 'var(--text-muted)'
                                }}>
                                {s}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={saveBulk} disabled={savingBulk}>
                  {savingBulk ? 'Saving…' : `✅ Save Attendance (${bulkRecords.length} students)`}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Attendance;
