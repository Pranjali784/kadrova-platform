import React, { useState } from 'react';
import { AboutEditorialBanner } from './BrandVisuals';

const FEATURE_AREAS = [
  {
    key: 'job-hunt',
    title: 'Job Hunt & Internal Career Mobility',
    problemSolved:
      'External job seekers and internal employees often see mixed or unclear listings, and recruiters lose track of referred candidates.',
    howItWorks:
      'Public visitors explore external openings and filter by location, department, or skills. Signed-in employees unlock internal mobility opportunities alongside external roles, submit referrals with automatic referrer attribution, and track their own referral submissions in one place.'
  },
  {
    key: 'policy-guidance',
    title: 'Location-Scoped Workplace Policy Guidance',
    problemSolved:
      'Employees working across different office hubs or remote setups often get conflicting or irrelevant policy information.',
    howItWorks:
      'Workplace policies are organized by location context so employees receive guidance tailored to their assigned location, while HR teams can publish and update location-specific policy documents.'
  },
  {
    key: 'ats-scan',
    title: 'Candidate Screening & Role Fit Assessment',
    problemSolved:
      'Hiring teams spend hours manually reviewing resumes without a consistent view of skill alignment or candidate fit.',
    howItWorks:
      'Applications and referrals are evaluated against role requirements to produce structured fit scores, matched skills, missing skill highlights, and concise recruiter summaries so HR managers can review and compare candidates efficiently.'
  },
  {
    key: 'role-access',
    title: 'Role-Based Workspace Experience',
    problemSolved:
      'Showing administrative screening tools or internal-only roles to every visitor creates clutter and exposes sensitive hiring workflows.',
    howItWorks:
      'Kadrova adapts navigation and permissions across Guest, Employee, and HR Manager roles—keeping public exploration simple while giving authorized employees and HR managers dedicated tools.'
  }
];

export default function AboutPage({ onNavigate, onOpenLogin, session }) {
  const [selectedKey, setSelectedKey] = useState('job-hunt');
  const activeArea = FEATURE_AREAS.find((f) => f.key === selectedKey) || FEATURE_AREAS[0];

  return (
    <div className="page-flow about-editorial">
      <section className="about-hero-band">
        <div className="about-hero-grid">
          <div>
            <span className="eyebrow-pill">About Kadrova</span>
            <h1 className="about-main-title">
              One enterprise workspace for job discovery, employee referrals, location policies, and candidate screening.
            </h1>
            <p className="about-lead">
              Kadrova brings everyday hiring, workplace policy guidance, and candidate evaluation
              into a single structured platform—built so candidates, employees, and HR teams each
              get the exact experience their role calls for.
            </p>
            <div className="hero-cta-row">
              <button type="button" className="btn-primary" onClick={() => onNavigate('roles')}>
                Explore Roles &amp; Demo Access
              </button>
              <button type="button" className="btn-secondary" onClick={() => onNavigate('jobs')}>
                Browse Open Roles
              </button>
              {!session?.token && (
                <button type="button" className="btn-ghost-link" onClick={onOpenLogin}>
                  Sign In →
                </button>
              )}
            </div>
          </div>

          <AboutEditorialBanner />
        </div>
      </section>

      <section className="about-story-section">
        <h2>Why Kadrova Is Needed &amp; What It Solves</h2>
        <p className="about-prose">
          In many organizations, career pages, internal job boards, employee referral tracking,
          workplace policy documents, and resume screening live in separate tools or spreadsheets.
          Kadrova connects these workflows so job seekers find clear openings, employees get
          location-accurate policy guidance and can refer talent easily, and HR managers evaluate
          candidates consistently.
        </p>

        <div className="interactive-pillar-bar">
          <div className="pillar-selector-list">
            {FEATURE_AREAS.map((item, idx) => (
              <button
                key={item.key}
                type="button"
                className={`pillar-row-btn ${selectedKey === item.key ? 'active' : ''}`}
                onClick={() => setSelectedKey(item.key)}
              >
                <span className="pillar-num">0{idx + 1}</span>
                <span>{item.title}</span>
              </button>
            ))}
          </div>

          <div className="pillar-detail-panel">
            <h3>{activeArea.title}</h3>
            <p>
              <strong>Problem Solved:</strong> {activeArea.problemSolved}
            </p>
            <p>
              <strong>How It Works:</strong> {activeArea.howItWorks}
            </p>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() =>
                onNavigate(
                  selectedKey === 'policy-guidance'
                    ? 'policies'
                    : selectedKey === 'ats-scan'
                    ? 'roles'
                    : selectedKey === 'role-access'
                    ? 'roles'
                    : 'jobs'
                )
              }
            >
              Go to Workspace →
            </button>
          </div>
        </div>
      </section>

      <section className="onboarding-band">
        <h2>How a First-Time Visitor Can Explore Kadrova</h2>
        <p className="about-prose">
          You can browse external openings and learn how the platform works right away as a guest.
          To experience employee referrals, location-scoped policy guidance, or the HR candidate
          screening console, open <strong>HR &amp; Roles</strong> to see how each account works and
          try the public exploration accounts.
        </p>
        <div className="onboarding-cta-row">
          <button type="button" className="btn-primary" onClick={() => onNavigate('roles')}>
            Open HR &amp; Roles Guide
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('jobs')}>
            Browse Jobs Portal
          </button>
        </div>
      </section>
    </div>
  );
}
