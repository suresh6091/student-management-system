import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Signup = () => {
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'admin' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Auto-login after register
      await login(form.email, form.password);
      toast.success(`Welcome, ${form.name}! Account created.`);
    } catch (err) {
      toast.error(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const strength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6) return { label: 'Too short', color: '#dc2626', width: '20%' };
    if (p.length < 8) return { label: 'Weak', color: '#d97706', width: '40%' };
    if (!/[A-Z]/.test(p) || !/[0-9]/.test(p)) return { label: 'Fair', color: '#f59e0b', width: '65%' };
    if (!/[^A-Za-z0-9]/.test(p)) return { label: 'Good', color: '#2563eb', width: '80%' };
    return { label: 'Strong', color: '#059669', width: '100%' };
  };

  const pw = strength();

  return (
    <div className="login-page">
      {/* Background blobs */}
      <div style={{
        position: 'absolute', width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
        bottom: '-150px', left: '-150px', borderRadius: '50%', pointerEvents: 'none'
      }} />

      <div className="login-card" style={{ maxWidth: '460px' }}>
        {/* Logo */}
        <div className="login-logo">
          <div className="login-icon">📚</div>
          <h1>Create Account</h1>
          <p>Join EduPortal — Student Information System</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>👤</span>
              <input
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="Dr. John Smith"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>✉️</span>
              <input
                type="email"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="you@institution.edu"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Role */}
          <div className="form-group">
            <label className="form-label">Role</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { value: 'admin', label: '🛡️ Admin', desc: 'Full access' },
                { value: 'teacher', label: '👨‍🏫 Teacher', desc: 'Manage grades' },
                { value: 'student', label: '🎓 Student', desc: 'View only' },
              ].map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => set('role', r.value)}
                  style={{
                    flex: 1, padding: '10px 8px', borderRadius: '8px', cursor: 'pointer',
                    border: `2px solid ${form.role === r.value ? '#2563eb' : 'rgba(255,255,255,0.1)'}`,
                    background: form.role === r.value ? 'rgba(37,99,235,0.15)' : 'rgba(255,255,255,0.04)',
                    color: form.role === r.value ? '#93c5fd' : '#94a3b8',
                    transition: 'all 0.2s', textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '18px' }}>{r.label.split(' ')[0]}</div>
                  <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '2px' }}>{r.label.split(' ')[1]}</div>
                  <div style={{ fontSize: '10px', opacity: 0.7 }}>{r.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔒</span>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '38px', paddingRight: '42px' }}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '16px'
                }}
              >{showPass ? '🙈' : '👁️'}</button>
            </div>
            {/* Strength bar */}
            {pw && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: pw.width, background: pw.color, borderRadius: '2px', transition: 'all 0.3s' }} />
                </div>
                <span style={{ fontSize: '11px', color: pw.color, fontWeight: '600', marginTop: '4px', display: 'block' }}>{pw.label}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>
                {form.confirmPassword && (form.password === form.confirmPassword ? '✅' : '❌')}
                {!form.confirmPassword && '🔒'}
              </span>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{
                  paddingLeft: '38px',
                  borderColor: form.confirmPassword
                    ? (form.password === form.confirmPassword ? '#059669' : '#dc2626')
                    : undefined
                }}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={e => set('confirmPassword', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Terms */}
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px', lineHeight: '1.6' }}>
            By creating an account you agree to our{' '}
            <span style={{ color: '#60a5fa', cursor: 'pointer' }}>Terms of Service</span>{' '}
            and{' '}
            <span style={{ color: '#60a5fa', cursor: 'pointer' }}>Privacy Policy</span>.
          </p>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                  Creating account…
                </span>
              : '🚀 Create Account'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
          <span style={{ color: '#475569', fontSize: '12px' }}>Already have an account?</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
        </div>

        <Link
          to="/login"
          style={{
            display: 'block', textAlign: 'center', padding: '10px',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
            color: '#93c5fd', fontSize: '14px', fontWeight: '500', textDecoration: 'none',
            background: 'rgba(255,255,255,0.03)', transition: 'all 0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
        >
          Sign In to Existing Account →
        </Link>
      </div>
    </div>
  );
};

export default Signup;