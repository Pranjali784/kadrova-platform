import React, { useState } from 'react';

const ROLE_CARDS = [
  {
    key: 'GUEST',
    badgeClass: 'badge-external',
    title: 'Guest Account',
    summary: 'Ideal for first-time visitors and external job seekers exploring open roles.',
    canDo: [
      'Browse public external job openings and filter by location, department, or skills',
      'Read how Kadrova works across hiring, referrals, policies, and candidate screening',
      'Sign in whenever you want to apply or test Employee and HR Manager features'
    ],
    restricted: [
      'Internal-only roles are not shown to guest visitors',
      'Employee referrals and personal referral tracking require signing in',
      'Location-scoped policy guidance and the HR screening console are not available in Guest mode'
    ]
  },
  {
    key: 'EMPLOYEE',
    badgeClass: 'badge-internal',
    title: 'Employee Account',
    summary: 'Built for internal team members looking at mobility roles, referrals, and location policies.',
    canDo: [
      'View both external openings and internal career mobility roles',
      'Refer candidates with automatic referrer details and track your submitted referrals',
      'Ask workplace policy questions scoped to your work location'
    ],
    restricted: [
      'Cannot publish new job postings or upload new workplace policies',
      'Does not see the HR candidate screening console'
    ]
  },
  {
    key: 'HR_MANAGER',
    badgeClass: 'badge-referred',
    title: 'HR Manager Account',
    summary: 'Built for HR teams managing job openings, workplace policies, and candidate screening.',
    canDo: [
      'Publish new external or internal job openings',
      'Add location-scoped workplace policies for employees',
      'Access the HR screening console to evaluate resumes against role requirements and review candidate reports'
    ],
    restricted: [
      'Policy guidance still respects location boundaries so regional rules stay clear',
      'Personal referral history focuses on referrals submitted by your account'
    ]
  }
];

export default function RoleGuidePage({ onNavigate, onOpenLogin }) {
  const [selectedRole, setSelectedRole] = useState('HR_MANAGER');
  const [copiedEmail, setCopiedEmail] = useState('');

  function copyEmail(email) {
    if (navigator.clipboard && email) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setCopiedEmail(email);
    window.setTimeout(() => setCopiedEmail(''), 1500);
  }

  return (
    <div className="page-flow role-guide-page">
      <section className="about-hero-band">
        <span className="eyebrow-pill">Roles &amp; Interactive Exploration</span>
        <h1 className="about-main-title">
          See how Guest, Employee, and HR Manager accounts experience Kadrova
        </h1>
        <p className="about-lead">
          Certain areas—such as internal mobility roles, employee referrals, location policy
          guidance, and the HR candidate screening console—are tailored to specific roles. Use the
          public exploration accounts below or switch between role tabs to see what each account can do.
        </p>

        <div className="hero-cta-row">
          <button type="button" className="btn-primary" onClick={onOpenLogin}>
            Sign In to Try an Account
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('jobs')}>
            Browse Jobs Portal
          </button>
        </div>
      </section>

      <section className="demo-credentials-section">
        <div className="section-head-row">
          <div>
            <h2>Public Exploration Accounts</h2>
            <p className="muted">
              Sign in with either account below to experience Employee vs. HR Manager capabilities firsthand.
            </p>
          </div>
          {copiedEmail && <span className="copy-toast">Copied {copiedEmail}</span>}
        </div>

        <div className="demo-accounts-grid">
          <div className="demo-account-card">
            <div className="demo-card-top">
              <span className="badge badge-referred">HR MANAGER</span>
              <span className="meta-pill">Full HR &amp; Screening Access</span>
            </div>
            <h3>HR Manager Exploration Account</h3>
            <div className="cred-line">
              <span>Account Email:</span>
              <code>hr@kadrova.ai</code>
              <button
                type="button"
                className="chip-btn"
                onClick={() => copyEmail('hr@kadrova.ai')}
              >
                Copy
              </button>
            </div>
            <p className="small-text muted">
              Lets you publish job openings, add location-scoped policies, and open the HR
              screening console to review candidate fit scores, matched skills, and summaries.
            </p>
          </div>

          <div className="demo-account-card">
            <div className="demo-card-top">
              <span className="badge badge-internal">EMPLOYEE</span>
              <span className="meta-pill">Mobility, Referrals &amp; Policy Guidance</span>
            </div>
            <h3>Employee Exploration Accounts</h3>
            <div className="cred-line">
              <span>Office Hub:</span>
              <code>aarav@kadrova.ai</code>
              <button
                type="button"
                className="chip-btn"
                onClick={() => copyEmail('aarav@kadrova.ai')}
              >
                Copy
              </button>
            </div>
            <div className="cred-line">
              <span>Remote:</span>
              <code>meera@kadrova.ai</code>
              <button
                type="button"
                className="chip-btn"
                onClick={() => copyEmail('meera@kadrova.ai')}
              >
                Copy
              </button>
            </div>
            <p className="small-text muted">
              Lets you explore internal openings, submit and track referrals, and check workplace
              policy guidance scoped to your location.
            </p>
          </div>
        </div>
      </section>

      <section className="role-comparison-section">
        <h2>Role-by-Role Feature &amp; Access Breakdown</h2>
        <div className="workflow-tabs-bar">
          {ROLE_CARDS.map((rc) => (
            <button
              key={rc.key}
              type="button"
              className={`workflow-tab-btn ${selectedRole === rc.key ? 'active' : ''}`}
              onClick={() => setSelectedRole(rc.key)}
            >
              {rc.title}
            </button>
          ))}
        </div>

        {ROLE_CARDS.filter((rc) => rc.key === selectedRole).map((rc) => (
          <div key={rc.key} className="role-detail-panel">
            <div className="role-detail-head">
              <div>
                <span className={`badge ${rc.badgeClass}`}>{rc.title}</span>
                <h3>{rc.title}</h3>
                <p className="muted">{rc.summary}</p>
              </div>
              <button type="button" className="btn-primary btn-sm" onClick={onOpenLogin}>
                Sign In to Explore
              </button>
            </div>

            <div className="role-lists-grid">
              <div>
                <h4>What This Role Can Do</h4>
                <ul className="workflow-checklist">
                  {rc.canDo.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>What Is Restricted or Hidden</h4>
                <ul className="workflow-checklist muted-list">
                  {rc.restricted.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
