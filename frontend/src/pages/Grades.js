import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const emptyForm = { student: '', course: '', semester: '', academicYear: '', marks: { internal: 0, external: 0 }, remarks: '' };

const Grades = () => {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterStudent, setFilterStudent] = useState('');
  const [editId, setEditId] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterStudent ? `?student=${filterStudent}` : '';
      const [gRes, sRes, cRes] = await Promise.all([
        api.get(`/grades${params}`),
        api.get('/students?limit=200'),
        api.get('/courses')
      ]);
      setGrades(gRes.data.data);
      setStudents(sRes.data.data);
      setCourses(cRes.data.data);
    } catch { toast.error('Failed to load grades'); }
    finally { setLoading(false); }
  }, [filterStudent]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (g) => {
    setEditId(g._id);
    setForm({
      student: g.student?._id || '', course: g.course?._id || '',
      semester: g.semester || '', academicYear: g.academicYear || '',
      marks: { internal: g.marks?.internal || 0, external: g.marks?.external || 0 },
      remarks: g.remarks || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/grades/${editId}`, form);
        toast.success('Grade updated!');
      } else {
        await api.post('/grades', form);
        toast.success('Grade saved!');
      }
      setShowModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this grade record?')) return;
    try {
      await api.delete(`/grades/${id}`);
      toast.success('Deleted');
      fetchAll();
    } catch { toast.error('Delete failed'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setMark = (k, v) => setForm(f => ({ ...f, marks: { ...f.marks, [k]: Number(v) } }));
  const total = (form.marks.internal || 0) + (form.marks.external || 0);

  const getGrade = (t) => {
    if (t >= 90) return { g: 'O', p: 10, c: '#059669' };
    if (t >= 85) return { g: 'A+', p: 9, c: '#059669' };
    if (t >= 75) return { g: 'A', p: 8, c: '#0891b2' };
    if (t >= 65) return { g: 'B+', p: 7, c: '#0891b2' };
    if (t >= 55) return { g: 'B', p: 6, c: '#7c3aed' };
    if (t >= 50) return { g: 'C', p: 5, c: '#d97706' };
    if (t >= 40) return { g: 'D', p: 4, c: '#d97706' };
    return { g: 'F', p: 0, c: '#dc2626' };
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Grades</h1><p>{grades.length} grade records</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Grade</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0, borderBottom: '1px solid var(--border)' }}>
          <div className="filter-bar">
            <select className="form-control" style={{ minWidth: '220px' }} value={filterStudent} onChange={e => setFilterStudent(e.target.value)}>
              <option value="">All Students</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
            </select>
            {filterStudent && <button className="btn btn-secondary" onClick={() => setFilterStudent('')}>Clear</button>}
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
          ) : grades.length === 0 ? (
            <div className="empty-state"><h3>No grades found</h3><button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={openAdd}>Add First Grade</button></div>
          ) : (
            <table>
              <thead>
                <tr><th>Student</th><th>Course</th><th>Semester</th><th>Year</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th><th>Points</th><th style={{textAlign:'right'}}>Actions</th></tr>
              </thead>
              <tbody>
                {grades.map(g => {
                  const { c } = getGrade(g.marks?.total || 0);
                  return (
                    <tr key={g._id}>
                      <td>
                        <div style={{ fontWeight: '500', fontSize: '14px' }}>{g.student?.firstName} {g.student?.lastName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{g.student?.studentId}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '13px', fontWeight: '500' }}>{g.course?.courseName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{g.course?.courseCode}</div>
                      </td>
                      <td style={{ textAlign: 'center' }}>{g.semester || '—'}</td>
                      <td style={{ fontSize: '13px' }}>{g.academicYear || '—'}</td>
                      <td style={{ textAlign: 'center' }}>{g.marks?.internal ?? '—'}</td>
                      <td style={{ textAlign: 'center' }}>{g.marks?.external ?? '—'}</td>
                      <td style={{ textAlign: 'center', fontWeight: '700', fontSize: '15px' }}>{g.marks?.total ?? '—'}</td>
                      <td>
                        <span className={`badge ${g.grade === 'F' ? 'badge-danger' : g.grade === 'O' || g.grade === 'A+' ? 'badge-success' : 'badge-info'}`}>
                          {g.grade}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: '700', color: c }}>{g.gradePoints}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => openEdit(g)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g._id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Grade' : 'Add Grade'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Student *</label>
                    <select className="form-control" value={form.student} onChange={e => set('student', e.target.value)} required>
                      <option value="">Select Student</option>
                      {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — {s.studentId}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course *</label>
                    <select className="form-control" value={form.course} onChange={e => set('course', e.target.value)} required>
                      <option value="">Select Course</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <select className="form-control" value={form.semester} onChange={e => set('semester', e.target.value)}>
                      <option value="">Select</option>
                      {[1,2,3,4,5,6,7,8].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Academic Year</label>
                    <input className="form-control" value={form.academicYear} onChange={e => set('academicYear', e.target.value)} placeholder="2024-25" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Internal Marks (max 40)</label>
                    <input type="number" min="0" max="40" className="form-control" value={form.marks.internal} onChange={e => setMark('internal', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">External Marks (max 60)</label>
                    <input type="number" min="0" max="60" className="form-control" value={form.marks.external} onChange={e => setMark('external', e.target.value)} />
                  </div>
                </div>

                {/* Live preview */}
                <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '16px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', fontWeight: '800', color: getGrade(total).c }}>{getGrade(total).g}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Grade</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', fontWeight: '800', color: getGrade(total).c }}>{getGrade(total).p}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Grade Points</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', fontWeight: '800' }}>{total}/100</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Marks</div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Remarks</label>
                  <textarea className="form-control" rows="2" value={form.remarks} onChange={e => set('remarks', e.target.value)} placeholder="Optional remarks…" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Update' : 'Save Grade'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Grades;
