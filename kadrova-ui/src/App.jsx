import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import Sidebar from './components/Sidebar';
import PolicyAssistantPage from './pages/PolicyAssistantPage';
import ResumeScreeningPage from './pages/ResumeScreeningPage';
import OnboardingPage from './pages/OnboardingPage';
import PerformanceReviewPage from './pages/PerformanceReviewPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('kadrova_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('policies');

  const handleLogout = () => {
    localStorage.removeItem('kadrova_token');
    localStorage.removeItem('kadrova_user');
    setUser(null);
    setActiveTab('policies');
  };

  if (!user) {
    return <LoginPage onLoginSuccess={(u) => setUser(u)} />;
  }

  const isHr = user.role === 'ROLE_HR_MANAGER' || user.role === 'ROLE_ADMIN';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <main className="flex-1 p-8 max-w-7xl mx-auto">
        {activeTab === 'policies' && <PolicyAssistantPage isHr={isHr} />}
        {activeTab === 'recruitment' && isHr && <ResumeScreeningPage />}
        {activeTab === 'onboarding' && <OnboardingPage user={user} isHr={isHr} />}
        {activeTab === 'performance' && isHr && <PerformanceReviewPage />}
        {activeTab === 'profile' && <ProfilePage user={user} />}
      </main>
    </div>
  );
}