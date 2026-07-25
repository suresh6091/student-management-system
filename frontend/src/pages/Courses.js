import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const DEPARTMENTS = ['Computer Science','Information Technology','Electronics','Mechanical','Civil','Mathematics','Physics','Chemistry','Business Administration','Other'];

const emptyForm = {
  courseCode: '', courseName: '', description: '', credits: '',
  department: '', instructor: '', semester: '', maxStudents: 60,
  status: 'Active', startDate: '', endDate: '',
  schedule: { days: [], startTime: '', endTime: '', room: '' }
};

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${search}` : '';
      const res = await api.get(`/courses${params}`);
      setCourses(res.data.data);
    } catch { toast.error('Failed to load courses'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c) => {
    setEditId(c._id);
    setForm({
      courseCode: c.courseCode, courseName: c.courseName, description: c.description || '',
      credits: c.credits, department: c.department, instructor: c.instructor,
      semester: c.semester || '', maxStudents: c.maxStudents || 60, status: c.status,
      startDate: c.startDate ? c.startDate.split('T')[0] : '',
      endDate: c.endDate ? c.endDate.split('T')[0] : '',
      schedule: c.schedule || { days: [], startTime: '', endTime: '', room: '' }
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/courses/${editId}`, form);
        toast.success('Course updated!');
      } else {
        await api.post('/courses', form);
        toast.success('Course created!');
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/courses/${deleteId}`);
      toast.success('Course deleted');
      setDeleteId(null);
      fetchCourses();
    } catch { toast.error('Delete failed'); }
  };

  const toggleDay = (day) => {
    const days = form.schedule.days.includes(day)
      ? form.schedule.days.filter(d => d !== day)
      : [...form.schedule.days, day];
    setForm(f => ({ ...f, schedule: { ...f.schedule, days } }));
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Courses</h1><p>{courses.length} courses total</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Course</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0, borderBottom: '1px solid var(--border)' }}>
          <div className="filter-bar">
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input className="form-control" placeholder="Search courses…" style={{ paddingLeft: '38px' }}
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
          ) : courses.length === 0 ? (
            <div className="empty-state">
              <h3>No courses found</h3>
              <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={openAdd}>Add First Course</button>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Course</th><th>Code</th><th>Department</th><th>Instructor</th><th>Credits</th><th>Sem</th><th>Enrolled</th><th>Status</th><th style={{textAlign:'right'}}>Actions</th></tr>
              </thead>
              <tbody>
                {courses.map(c => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ fontWeight: '500' }}>{c.courseName}</div>
                      {c.description && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.description.slice(0, 50)}…</div>}
                    </td>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: '600', color: 'var(--primary)', fontSize: '13px' }}>{c.courseCode}</span></td>
                    <td style={{ fontSize: '13px' }}>{c.department}</td>
                    <td style={{ fontSize: '13px' }}>{c.instructor}</td>
                    <td style={{ textAlign: 'center' }}><span className="badge badge-purple">{c.credits}</span></td>
                    <td style={{ textAlign: 'center' }}>{c.semester || '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '13px' }}>{c.enrolledStudents?.length || 0}/{c.maxStudents}</span>
                    </td>
                    <td><span className={`badge badge-${c.status === 'Active' ? 'success' : c.status === 'Completed' ? 'info' : 'secondary'}`}>{c.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(c._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '680px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Edit Course' : 'Add New Course'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Course Code *</label>
                    <input className="form-control" value={form.courseCode} onChange={e => set('courseCode', e.target.value.toUpperCase())} required placeholder="CS101" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course Name *</label>
                    <input className="form-control" value={form.courseName} onChange={e => set('courseName', e.target.value)} required placeholder="Data Structures" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select className="form-control" value={form.department} onChange={e => set('department', e.target.value)} required>
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Instructor *</label>
                    <input className="form-control" value={form.instructor} onChange={e => set('instructor', e.target.value)} required placeholder="Dr. Smith" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Credits *</label>
                    <input type="number" min="1" max="6" className="form-control" value={form.credits} onChange={e => set('credits', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <select className="form-control" value={form.semester} onChange={e => set('semester', e.target.value)}>
                      <option value="">Select</option>
                      {[1,2,3,4,5,6,7,8].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Students</label>
                    <input type="number" className="form-control" value={form.maxStudents} onChange={e => set('maxStudents', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                      <option>Active</option><option>Inactive</option><option>Completed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-control" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input type="date" className="form-control" value={form.endDate} onChange={e => set('endDate', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="2" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief course description" />
                </div>
                <div className="form-group">
                  <label className="form-label">Schedule Days</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {DAYS.map(d => (
                      <button type="button" key={d} onClick={() => toggleDay(d)}
                        style={{
                          padding: '6px 14px', borderRadius: '20px', border: '1px solid',
                          borderColor: form.schedule.days.includes(d) ? 'var(--primary)' : 'var(--border)',
                          background: form.schedule.days.includes(d) ? 'var(--primary)' : 'transparent',
                          color: form.schedule.days.includes(d) ? 'white' : 'var(--text-muted)',
                          cursor: 'pointer', fontSize: '13px', fontWeight: '500'
                        }}>{d}</button>
                    ))}
                  </div>
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Start Time</label>
                    <input type="time" className="form-control" value={form.schedule.startTime}
                      onChange={e => setForm(f => ({ ...f, schedule: { ...f.schedule, startTime: e.target.value } }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Time</label>
                    <input type="time" className="form-control" value={form.schedule.endTime}
                      onChange={e => setForm(f => ({ ...f, schedule: { ...f.schedule, endTime: e.target.value } }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Room</label>
                    <input className="form-control" value={form.schedule.room} placeholder="Room 101"
                      onChange={e => setForm(f => ({ ...f, schedule: { ...f.schedule, room: e.target.value } }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Update Course' : 'Add Course'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Delete Course</h3><button className="modal-close" onClick={() => setDeleteId(null)}>✕</button></div>
            <div className="modal-body"><p style={{ color: 'var(--text-muted)' }}>Are you sure? This action cannot be undone.</p></div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
