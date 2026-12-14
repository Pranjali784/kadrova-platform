import React from 'react';

function getInitials(nameOrEmail = '') {
  const parts = nameOrEmail.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return nameOrEmail.slice(0, 2).toUpperCase() || 'GU';
}

export default function ProfilePage({ session, onNavigate, onOpenLogin, onLogout }) {
  const isAuthenticated = Boolean(session?.token);
  const displayName = session?.fullName || 'Guest Visitor';
  const role = session?.role || 'GUEST';
  const location = session?.location || 'Public Portal (No Office Scope)';
  const email = session?.email || 'No signed-in account';

  return (
    <div className="module-container profile-page-view">
      <div className="profile-page-top">
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => onNavigate('home')}
        >
          ← Back to Home
        </button>
      </div>

      <section className="profile-page-hero">
        <div className="profile-page-identity">
          <div className="profile-avatar-xl">{getInitials(displayName)}</div>
          <div>
            <span className="role-badge">{role}</span>
            <h1 className="profile-page-name">{displayName}</h1>
            <p className="muted">{email}</p>
          </div>
        </div>

        <div className="profile-page-actions">
          {isAuthenticated ? (
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                onLogout();
                onNavigate('home');
              }}
            >
              Sign Out
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={onOpenLogin}>
              Sign In with JWT
            </button>
          )}
        </div>
      </section>

      <section className="profile-page-grid">
        <div className="profile-info-card">
          <span className="small-text muted">Assigned Role</span>
          <strong>{role}</strong>
          <p className="small-text muted">
            {role === 'HR_MANAGER'
              ? 'Full access to job publishing, policy ingestion, referral tracking, and candidate screening.'
              : role === 'EMPLOYEE'
              ? 'Access to internal and external roles, employee referrals, and location-scoped policy guidance.'
              : 'Access to public external job listings and application submission.'}
          </p>
        </div>

        <div className="profile-info-card">
          <span className="small-text muted">Work Location Scope</span>
          <strong>{location}</strong>
          <p className="small-text muted">
            Policy guidance and location queries align with your active workspace scope.
          </p>
        </div>

        <div className="profile-info-card">
          <span className="small-text muted">Session &amp; Authentication</span>
          <strong>{isAuthenticated ? 'JWT Bearer Session Active' : 'Guest Session'}</strong>
          <p className="small-text muted">
            {isAuthenticated
              ? 'Requests carry your signed authentication token for protected endpoints.'
              : 'Sign in using workspace credentials to unlock employee or HR capabilities.'}
          </p>
        </div>

        <div className="profile-info-card">
          <span className="small-text muted">Workspace Navigation</span>
          <div className="profile-nav-shortcuts">
            <button type="button" className="btn-secondary btn-sm" onClick={() => onNavigate('jobs')}>
              Jobs Portal
            </button>
            {role !== 'GUEST' && (
              <>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onNavigate('referrals')}
                >
                  My Referrals
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onNavigate('policies')}
                >
                  Policy Guidance
                </button>
              </>
            )}
            {role === 'HR_MANAGER' && (
              <button type="button" className="btn-secondary btn-sm" onClick={() => onNavigate('ats')}>
                HR Screening Console
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
