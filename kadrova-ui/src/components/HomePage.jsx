import React, { useState } from 'react';
import { EnterpriseHeroVisual } from './BrandVisuals';

const WORKFLOW_TABS = [
  {
    id: 'hiring',
    label: 'Hiring & Employee Referrals',
    headline: 'Separate external career discovery from internal mobility',
    description:
      'Public visitors browse EXTERNAL openings, while signed-in employees and HR managers unlock INTERNAL roles, submit referrals with automatic referrer attribution, and track their own submissions.',
    points: [
      'Role-aware job visibility (EXTERNAL vs. INTERNAL)',
      'Multi-criteria filtering by location, department, and skills',
      'Automatic referrer attribution and personal submission tracking'
    ],
    ctaLabel: 'Open Jobs Portal',
    targetTab: 'jobs'
  },
  {
    id: 'policies',
    label: 'Location-Governed Policies',
    headline: 'Policy guidance tailored to each employee’s work location',
    description:
      'HR teams publish location-specific guidelines while employees receive policy guidance scoped to their assigned office or remote location—preventing cross-location confusion.',
    points: [
      'Location-scoped policy retrieval by work hub or remote status',
      'Clear separation between regional and general guidelines',
      'Accessible to authenticated employees and HR managers'
    ],
    ctaLabel: 'Open Policy Guidance',
    targetTab: 'policies'
  },
  {
    id: 'assessment',
    label: 'Candidate & Role Assessment',
    headline: 'Structured candidate screening alongside semantic matching',
    description:
      'HR managers review incoming applications with structured skill alignment, matched and missing skill breakdowns, and ranked candidate reports.',
    points: [
      'Structured fit scores, matched skills, and gap highlights',
      'Filterable candidate screening reports for HR managers',
      'Clear distinction between referred and direct applicants'
    ],
    ctaLabel: 'Learn About Kadrova',
    targetTab: 'about'
  }
];

export default function HomePage({ session, onNavigate, onOpenLogin }) {
  const [activeWorkflowId, setActiveWorkflowId] = useState('hiring');
  const currentWorkflow =
    WORKFLOW_TABS.find((w) => w.id === activeWorkflowId) || WORKFLOW_TABS[0];

  const isHr = session?.role === 'HR_MANAGER';
  const roleLabel = session?.role || 'GUEST';

  return (
    <div className="page-flow">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="eyebrow-pill">Enterprise Workforce &amp; Hiring Operations</span>
          <h1 className="home-display-title">
            Structured hiring, location-governed policies, and clear candidate assessment.
          </h1>
          <p className="home-subtitle">
            Kadrova unifies external and internal job portals, employee referrals, location-scoped
            policy guidance, and candidate-to-role screening under role-based access control.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-primary" onClick={() => onNavigate('jobs')}>
              Browse Open Roles
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('about')}>
              About Kadrova
            </button>
            {!session?.token && (
              <button type="button" className="btn-ghost-link" onClick={onOpenLogin}>
                Sign in →
              </button>
            )}
          </div>

          <div className="hero-metrics-inline">
            <div>
              <strong>Role-Based Access</strong>
              <span>Guest · Employee · HR</span>
            </div>
            <div className="metric-divider" />
            <div>
              <strong>Policy Governance</strong>
              <span>Location-Scoped Rules</span>
            </div>
            <div className="metric-divider" />
            <div>
              <strong>Active Session</strong>
              <span>{roleLabel}</span>
            </div>
          </div>
        </div>

        <EnterpriseHeroVisual />
      </section>

      <section className="interactive-showcase">
        <div className="section-heading-center">
          <span className="eyebrow-pill">Platform Capabilities</span>
          <h2>Designed for candidates, employees, and HR teams</h2>
          <p className="muted">
            Select a capability below to see how Kadrova supports each stage of workplace operations.
          </p>
        </div>

        <div className="workflow-tabs-bar" role="tablist">
          {WORKFLOW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeWorkflowId === tab.id}
              className={`workflow-tab-btn ${activeWorkflowId === tab.id ? 'active' : ''}`}
              onClick={() => setActiveWorkflowId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="workflow-stage">
          <div className="workflow-stage-left">
            <h3>{currentWorkflow.headline}</h3>
            <p className="workflow-desc">{currentWorkflow.description}</p>
            <ul className="workflow-checklist">
              {currentWorkflow.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <div className="workflow-stage-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (currentWorkflow.targetTab === 'policies' && roleLabel === 'GUEST') {
                    onOpenLogin();
                  } else {
                    onNavigate(currentWorkflow.targetTab);
                  }
                }}
              >
                {currentWorkflow.ctaLabel}
              </button>
              {isHr && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onNavigate('ats')}
                >
                  Open HR ATS Console
                </button>
              )}
            </div>
          </div>

          <div className="workflow-stage-right">
            <div className="mini-preview-panel">
              <div className="mini-preview-top">
                <span className="dot red" />
                <span className="dot yellow" />
                <span className="dot green" />
                <span className="muted small-text">Capability Overview</span>
              </div>
              <div className="mini-preview-body">
                {activeWorkflowId === 'hiring' && (
                  <>
                    <div className="preview-row">
                      <span className="badge badge-external">EXTERNAL</span>
                      <span>Available to all visitors and employees</span>
                    </div>
                    <div className="preview-row">
                      <span className="badge badge-internal">INTERNAL</span>
                      <span>Available to employees and HR teams</span>
                    </div>
                    <div className="preview-row">
                      <span className="badge badge-referred">REFERRALS</span>
                      <span>Tracks referrer attribution and status</span>
                    </div>
                  </>
                )}
                {activeWorkflowId === 'policies' && (
                  <>
                    <div className="preview-row">
                      <span className="meta-pill">OFFICE HUB</span>
                      <span>Location-specific workplace guidelines</span>
                    </div>
                    <div className="preview-row">
                      <span className="meta-pill">REMOTE</span>
                      <span>Remote team policy boundaries</span>
                    </div>
                    <div className="preview-row">
                      <span className="badge badge-external">SCOPED</span>
                      <span>Aligned to authenticated user location</span>
                    </div>
                  </>
                )}
                {activeWorkflowId === 'assessment' && (
                  <>
                    <div className="preview-row">
                      <span className="meta-pill">ALIGNMENT</span>
                      <span>Evaluates candidate fit against role needs</span>
                    </div>
                    <div className="preview-row">
                      <span className="badge badge-referred">SKILLS</span>
                      <span>Highlights matched skills and skill gaps</span>
                    </div>
                    <div className="preview-row">
                      <span className="badge badge-neutral">REPORTING</span>
                      <span>Organized screening view for HR</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
