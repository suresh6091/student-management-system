import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

const DEPARTMENTS = ['Computer Science','Information Technology','Electronics','Mechanical','Civil','Mathematics','Physics','Chemistry','Business Administration','Other'];
const STATUSES = ['Active','Inactive','Graduated','Suspended','On Leave'];

const avatarColor = (name) => {
  const colors = ['#2563eb','#7c3aed','#059669','#d97706','#dc2626','#0891b2'];
  return colors[name?.charCodeAt(0) % colors.length] || '#2563eb';
};

const Students = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ search: '', department: '', status: '', page: 1 });
  const [deleteId, setDeleteId] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.department) params.append('department', filters.department);
      if (filters.status) params.append('status', filters.status);
      params.append('page', filters.page);
      params.append('limit', 10);
      const res = await api.get(`/students?${params}`);
      setStudents(res.data.data);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      setDeleteId(null);
      fetchStudents();
    } catch {
      toast.error('Delete failed');
    }
  };

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p>{total} total students</p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Student
        </Link>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="card-body" style={{ paddingBottom: '0', borderBottom: '1px solid var(--border)' }}>
          <div className="filter-bar">
            <div className="search-input" style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, ID, email…"
                style={{ paddingLeft: '38px' }}
                value={filters.search}
                onChange={e => setFilter('search', e.target.value)}
              />
            </div>
            <select className="form-control" style={{ width: '180px' }} value={filters.department} onChange={e => setFilter('department', e.target.value)}>
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="form-control" style={{ width: '140px' }} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
              <option value="">All Status</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {(filters.search || filters.department || filters.status) && (
              <button className="btn btn-secondary" onClick={() => setFilters({ search: '', department: '', status: '', page: 1 })}>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>
          ) : students.length === 0 ? (
            <div className="empty-state">
              <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
              </svg>
              <h3>No students found</h3>
              <p>Try adjusting your search filters</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Program</th>
                  <th>Semester</th>
                  <th>Status</th>
                  <th>GPA</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{ background: avatarColor(s.firstName), width: '36px', height: '36px', fontSize: '13px' }}>
                          {s.firstName?.charAt(0)}{s.lastName?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: '500' }}>{s.firstName} {s.lastName}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span style={{ fontFamily: 'monospace', color: 'var(--primary)', fontWeight: '600', fontSize: '13px' }}>{s.studentId}</span></td>
                    <td style={{ fontSize: '13px' }}>{s.department}</td>
                    <td><span className="badge badge-info">{s.program}</span></td>
                    <td style={{ textAlign: 'center' }}>{s.semester || '—'}</td>
                    <td>
                      <span className={`badge badge-${
                        s.status === 'Active' ? 'success' :
                        s.status === 'Graduated' ? 'info' :
                        s.status === 'On Leave' ? 'warning' : 'danger'
                      }`}>{s.status}</span>
                    </td>
                    <td style={{ fontWeight: '600', color: s.gpa >= 7 ? 'var(--success)' : s.gpa >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
                      {s.gpa?.toFixed(2) || '0.00'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button onClick={() => navigate(`/students/${s._id}`)} className="btn btn-secondary btn-sm">View</button>
                        <button onClick={() => navigate(`/students/${s._id}/edit`)} className="btn btn-outline btn-sm">Edit</button>
                        <button onClick={() => setDeleteId(s._id)} className="btn btn-danger btn-sm">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="pagination" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Page {filters.page} of {pages} · {total} students
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="page-btn" disabled={filters.page === 1} onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>← Prev</button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${filters.page === p ? ' active' : ''}`} onClick={() => setFilters(f => ({ ...f, page: p }))}>{p}</button>
              ))}
              <button className="page-btn" disabled={filters.page === pages} onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirm Delete</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-muted)' }}>Are you sure you want to delete this student? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete Student</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
