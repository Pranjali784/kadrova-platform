import React, { useState } from 'react';
import { loginUser } from '../api/kadrovaApi';

const DEMO_ACCOUNTS = [
  { label: 'HR Manager (Bengaluru)', email: 'hr@kadrova.ai' },
  { label: 'Employee — Aarav (Bengaluru)', email: 'aarav@kadrova.ai' },
  { label: 'Employee — Meera (Remote)', email: 'meera@kadrova.ai' }
];

export default function LoginModal({ onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('aarav@kadrova.ai');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser(email.trim(), password);
      const token = data.token || data.accessToken || data.jwt;
      const role = data.role || data.userRole || 'EMPLOYEE';
      const fullName = data.fullName || data.name || email.trim();
      const location = data.location || '';
      const userEmail = data.email || email.trim();

      if (!token) {
        throw new Error('Login succeeded but no JWT token field was returned.');
      }

      onLoginSuccess({
        token,
        role,
        fullName,
        location,
        email: userEmail
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Sign In to Kadrova</h2>
            <p className="muted">Authenticate with JWT to unlock role-based workspace modules</p>
          </div>
          <button className="btn-ghost" onClick={onClose} type="button">✕</button>
        </div>

        <div className="quick-fill-row">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              className="chip-btn"
              onClick={() => setEmail(acc.email)}
            >
              {acc.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label>Work Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@kadrova.ai"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
