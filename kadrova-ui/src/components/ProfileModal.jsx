import React from 'react';

function getInitials(nameOrEmail = '') {
  const parts = nameOrEmail.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return nameOrEmail.slice(0, 2).toUpperCase() || 'GU';
}

export default function ProfileModal({ session, onClose, onOpenLogin, onLogout, onNavigate }) {
  const isAuthenticated = Boolean(session?.token);
  const displayName = session?.fullName || 'Guest Visitor';
  const role = session?.role || 'GUEST';
  const location = session?.location || 'Not set (Public Portal)';
  const email = session?.email || 'Unauthenticated session';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card profile-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="profile-header-identity">
            <div className="profile-avatar-lg">{getInitials(displayName)}</div>
            <div>
              <h2>{displayName}</h2>
              <p className="muted small-text">{email}</p>
            </div>
          </div>
          <button className="btn-ghost" onClick={onClose} type="button" aria-label="Close profile">
            ✕
          </button>
        </div>

        <div className="profile-details-grid">
          <div className="profile-detail-box">
            <span className="muted small-text">Role & Access Level</span>
            <div>
              <span className="role-badge">{role}</span>
            </div>
          </div>

          <div className="profile-detail-box">
            <span className="muted small-text">Work Location Scope</span>
            <strong>{location}</strong>
          </div>

          <div className="profile-detail-box">
            <span className="muted small-text">Authentication Mode</span>
            <strong>{isAuthenticated ? 'Stateless Bearer JWT' : 'Guest / Public Session'}</strong>
          </div>

          <div className="profile-detail-box">
            <span className="muted small-text">Portal & RAG Scope</span>
            <strong>
              {role === 'HR_MANAGER'
                ? 'Full HR + ATS + Policy Ingest'
                : role === 'EMPLOYEE'
                ? 'Internal & External Jobs + Scoped RAG'
                : 'External Jobs Only'}
            </strong>
          </div>
        </div>

        <div className="profile-capabilities">
          <div className="muted small-text"><strong>Enabled Capabilities</strong></div>
          <div className="capability-pills">
            <span className="meta-pill">Jobs Portal</span>
            {(role === 'EMPLOYEE' || role === 'HR_MANAGER') && (
              <>
                <span className="meta-pill">Referrals & My Submissions</span>
                <span className="meta-pill">Location Policy RAG</span>
              </>
            )}
            {role === 'HR_MANAGER' && (
              <>
                <span className="meta-pill">Job Publishing</span>
                <span className="meta-pill">Policy Ingestion</span>
                <span className="meta-pill">AI ATS & pgvector Ranking</span>
              </>
            )}
          </div>
        </div>

        <div className="profile-quick-links">
          {role !== 'GUEST' && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                onNavigate('referrals');
                onClose();
              }}
            >
              My Referrals
            </button>
          )}
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              onNavigate('about');
              onClose();
            }}
          >
            About Kadrova
          </button>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          {isAuthenticated ? (
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
            >
              Sign In with JWT
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
