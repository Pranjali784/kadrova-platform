import React, { useEffect, useState } from 'react';
import LoginModal from './components/LoginModal';
import ProfilePage from './components/ProfilePage';
import HomePage from './components/HomePage';
import AboutPage from './components/AboutPage';
import RoleGuidePage from './components/RoleGuidePage';
import JobsPortal from './components/JobsPortal';
import ReferralsHub from './components/ReferralsHub';
import PolicyRagWorkspace from './components/PolicyRagWorkspace';
import HrAtsConsole from './components/HrAtsConsole';

const STORAGE_KEY = 'kadrova_session_v1';

function getInitials(nameOrEmail = '') {
  const parts = nameOrEmail.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return nameOrEmail.slice(0, 2).toUpperCase() || 'GU';
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('home');
  const [homePulse, setHomePulse] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [session]);

  const role = session?.role || 'GUEST';
  const avatarLabel = getInitials(session?.fullName || session?.email || 'Guest');

  function navigateTo(tab, withHomeEffect = false) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tab === 'home' && withHomeEffect) {
      setHomePulse(false);
      requestAnimationFrame(() => {
        setHomePulse(true);
        window.setTimeout(() => setHomePulse(false), 900);
      });
    }
  }

  function handleLogout() {
    setSession(null);
    if (activeTab === 'ats') {
      navigateTo('home', true);
    }
  }

  return (
    <div className="app-shell">
      <header className="top-navbar">
        <div className="top-nav-left">
          <button
            type="button"
            className="brand-button"
            onClick={() => navigateTo('home', true)}
            title="Return to Kadrova Home"
          >
            <span className="brand-logo">K</span>
            <span className="brand-name">Kadrova</span>
          </button>

          <nav className="top-nav-links" aria-label="Primary Navigation">
            <button
              type="button"
              className={`top-nav-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => navigateTo('home', false)}
            >
              Home
            </button>

            <button
              type="button"
              className={`top-nav-link ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => navigateTo('about', false)}
            >
              About
            </button>

            <button
              type="button"
              className={`top-nav-link ${activeTab === 'roles' ? 'active' : ''}`}
              onClick={() => navigateTo('roles', false)}
            >
              HR &amp; Roles
            </button>

            <button
              type="button"
              className={`top-nav-link ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => navigateTo('jobs', false)}
            >
              Jobs Portal
            </button>

            <button
              type="button"
              className={`top-nav-link ${activeTab === 'referrals' ? 'active' : ''}`}
              onClick={() => navigateTo('referrals', false)}
            >
              Referrals
            </button>

            <button
              type="button"
              className={`top-nav-link ${activeTab === 'policies' ? 'active' : ''}`}
              onClick={() => navigateTo('policies', false)}
            >
              Policy RAG
            </button>

            {role === 'HR_MANAGER' && (
              <button
                type="button"
                className={`top-nav-link ${activeTab === 'ats' ? 'active' : ''}`}
                onClick={() => navigateTo('ats', false)}
              >
                HR ATS Console
              </button>
            )}
          </nav>
        </div>

        <div className="top-nav-right">
          <span className="top-role-pill">{role}</span>

          {!session && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setLoginOpen(true)}
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            className={`profile-circle-btn ${activeTab === 'profile' ? 'is-selected' : ''}`}
            onClick={() => navigateTo('profile', false)}
            title={`${session?.fullName || 'Guest Visitor'} (${role}) — Open Profile Page`}
            aria-label="Open profile page"
          >
            {avatarLabel}
          </button>
        </div>
      </header>

      <main className="main-content">
        <div
          key={activeTab}
          className={`view-transition ${activeTab === 'home' && homePulse ? 'home-return-pulse' : ''}`}
        >
          {activeTab === 'home' && (
            <HomePage
              session={session}
              onNavigate={(tab) => navigateTo(tab, false)}
              onOpenLogin={() => setLoginOpen(true)}
            />
          )}
          {activeTab === 'about' && (
            <AboutPage
              session={session}
              onNavigate={(tab) => navigateTo(tab, false)}
              onOpenLogin={() => setLoginOpen(true)}
            />
          )}
          {activeTab === 'roles' && (
            <RoleGuidePage
              session={session}
              onNavigate={(tab) => navigateTo(tab, false)}
              onOpenLogin={() => setLoginOpen(true)}
            />
          )}
          {activeTab === 'jobs' && (
            <JobsPortal session={session} onOpenLogin={() => setLoginOpen(true)} />
          )}
          {activeTab === 'referrals' && (
            <ReferralsHub session={session} onOpenLogin={() => setLoginOpen(true)} />
          )}
          {activeTab === 'policies' && (
            <PolicyRagWorkspace session={session} onOpenLogin={() => setLoginOpen(true)} />
          )}
          {activeTab === 'ats' && (
            <HrAtsConsole session={session} onOpenLogin={() => setLoginOpen(true)} />
          )}
          {activeTab === 'profile' && (
            <ProfilePage
              session={session}
              onNavigate={(tab) => navigateTo(tab, false)}
              onOpenLogin={() => setLoginOpen(true)}
              onLogout={handleLogout}
            />
          )}
        </div>
      </main>

      {activeTab === 'home' ? (
        <footer className="home-footer">
          <div className="home-footer-inner">
            <div className="footer-brand-row">
              <span className="brand-logo sm">K</span>
              <span className="brand-name">Kadrova</span>
              <span className="muted small-text">• Role-Based Workforce &amp; Hiring Operations</span>
            </div>
            <div className="home-footer-links">
              <button type="button" className="footer-link-btn" onClick={() => navigateTo('about')}>
                About
              </button>
              <button type="button" className="footer-link-btn" onClick={() => navigateTo('roles')}>
                HR &amp; Roles
              </button>
              <button type="button" className="footer-link-btn" onClick={() => navigateTo('jobs')}>
                Jobs Portal
              </button>
              <button type="button" className="footer-link-btn" onClick={() => navigateTo('profile')}>
                Profile
              </button>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="minimal-footer">
          <span>© 2026 Kadrova</span>
          <div className="minimal-footer-links">
            <button type="button" className="footer-link-btn" onClick={() => navigateTo('home', true)}>
              Home
            </button>
            <button type="button" className="footer-link-btn" onClick={() => navigateTo('about')}>
              About
            </button>
            <button type="button" className="footer-link-btn" onClick={() => navigateTo('profile')}>
              Profile
            </button>
          </div>
        </footer>
      )}

      {loginOpen && (
        <LoginModal
          onClose={() => setLoginOpen(false)}
          onLoginSuccess={(newSession) => setSession(newSession)}
        />
      )}
    </div>
  );
}
