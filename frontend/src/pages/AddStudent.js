import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

const DEPARTMENTS = ['Computer Science','Information Technology','Electronics','Mechanical','Civil','Mathematics','Physics','Chemistry','Business Administration','Other'];
const PROGRAMS = ['B.Tech','M.Tech','BCA','MCA','B.Sc','M.Sc','MBA','BBA','PhD','Other'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

const AddStudent = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = window.location.pathname.includes('/edit');

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    dateOfBirth: '', gender: '', department: '', program: '',
    semester: '', year: '', status: 'Active', gpa: '',
    guardianName: '', guardianPhone: '', bloodGroup: '',
    address: { street: '', city: '', state: '', zipCode: '', country: 'India' }
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (id && isEdit) {
      setFetching(true);
      api.get(`/students/${id}`)
        .then(res => {
          const s = res.data.data;
          setForm({
            firstName: s.firstName || '', lastName: s.lastName || '',
            email: s.email || '', phone: s.phone || '',
            dateOfBirth: s.dateOfBirth ? s.dateOfBirth.split('T')[0] : '',
            gender: s.gender || '', department: s.department || '',
            program: s.program || '', semester: s.semester || '',
            year: s.year || '', status: s.status || 'Active',
            gpa: s.gpa || '', guardianName: s.guardianName || '',
            guardianPhone: s.guardianPhone || '', bloodGroup: s.bloodGroup || '',
            address: s.address || { street: '', city: '', state: '', zipCode: '', country: 'India' }
          });
        })
        .catch(() => toast.error('Failed to load student'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const setAddr = (key, val) => setForm(f => ({ ...f, address: { ...f.address, [key]: val } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/students/${id}`, form);
        toast.success('Student updated successfully!');
        navigate(`/students/${id}`);
      } else {
        const res = await api.post('/students', form);
        toast.success('Student added successfully!');
        navigate(`/students/${res.data.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/students">Students</Link>
        <span>›</span>
        <span>{isEdit ? 'Edit Student' : 'Add New Student'}</span>
      </div>

      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Student' : 'Add New Student'}</h1>
          <p>{isEdit ? 'Update student information' : 'Fill in the details to register a new student'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Personal Info */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-header"><h3>👤 Personal Information</h3></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <input className="form-control" value={form.firstName} onChange={e => set('firstName', e.target.value)} required placeholder="John" />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name *</label>
                <input className="form-control" value={form.lastName} onChange={e => set('lastName', e.target.value)} required placeholder="Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input type="email" className="form-control" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="john.doe@example.com" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 9876543210" />
              </div>
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input type="date" className="form-control" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-control" value={form.gender} onChange={e => set('gender', e.target.value)}>
                  <option value="">Select Gender</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <select className="form-control" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Info */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-header"><h3>🎓 Academic Information</h3></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select className="form-control" value={form.department} onChange={e => set('department', e.target.value)} required>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Program *</label>
                <select className="form-control" value={form.program} onChange={e => set('program', e.target.value)} required>
                  <option value="">Select Program</option>
                  {PROGRAMS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Semester</label>
                <select className="form-control" value={form.semester} onChange={e => set('semester', e.target.value)}>
                  <option value="">Select Semester</option>
                  {[1,2,3,4,5,6,7,8,9,10].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-control" value={form.year} onChange={e => set('year', e.target.value)}>
                  <option value="">Select Year</option>
                  {[1,2,3,4,5,6].map(y => <option key={y}>Year {y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                  <option>Active</option><option>Inactive</option>
                  <option>Graduated</option><option>Suspended</option><option>On Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">GPA (0–10)</label>
                <input type="number" className="form-control" min="0" max="10" step="0.01" value={form.gpa} onChange={e => set('gpa', e.target.value)} placeholder="8.50" />
              </div>
            </div>
          </div>
        </div>

        {/* Guardian Info */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-header"><h3>👨‍👩‍👧 Guardian Information</h3></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Guardian Name</label>
                <input className="form-control" value={form.guardianName} onChange={e => set('guardianName', e.target.value)} placeholder="Parent / Guardian name" />
              </div>
              <div className="form-group">
                <label className="form-label">Guardian Phone</label>
                <input className="form-control" value={form.guardianPhone} onChange={e => set('guardianPhone', e.target.value)} placeholder="+91 9876543210" />
              </div>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header"><h3>📍 Address</h3></div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input className="form-control" value={form.address.street} onChange={e => setAddr('street', e.target.value)} placeholder="123 Main St" />
            </div>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-control" value={form.address.city} onChange={e => setAddr('city', e.target.value)} placeholder="Mumbai" />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-control" value={form.address.state} onChange={e => setAddr('state', e.target.value)} placeholder="Maharashtra" />
              </div>
              <div className="form-group">
                <label className="form-label">ZIP Code</label>
                <input className="form-control" value={form.address.zipCode} onChange={e => setAddr('zipCode', e.target.value)} placeholder="400001" />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/students')}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? '💾 Update Student' : '✅ Add Student'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddStudent;
