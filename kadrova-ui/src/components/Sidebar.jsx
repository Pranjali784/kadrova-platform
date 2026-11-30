import { BookOpen, FileUser, Compass, Award, LogOut, ShieldCheck, ChevronRight } from 'lucide-react';

export default function Sidebar({ user, activeTab, setActiveTab, onLogout }) {
  const isHr = user?.role === 'ROLE_HR_MANAGER' || user?.role === 'ROLE_ADMIN';

  const navItems = [
    { id: 'policies', label: 'HR Policy Assistant', sub: 'Module 3 · RAG Engine', icon: BookOpen, hrOnly: false },
    { id: 'recruitment', label: 'Resume Screening', sub: 'Module 4 · AI ATS', icon: FileUser, hrOnly: true },
    { id: 'onboarding', label: '30-60-90 Onboarding', sub: 'Module 5A · Workflows', icon: Compass, hrOnly: false },
    { id: 'performance', label: 'Performance Reviews', sub: 'Module 5B · Calibration', icon: Award, hrOnly: true },
  ];

  return (
    <aside className="w-68 bg-slate-950 text-slate-200 flex flex-col justify-between min-h-screen border-r border-slate-800">
      <div>
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-bold text-white tracking-wide">KADROVA</div>
            <div className="text-[11px] text-slate-400">Enterprise HR Suite</div>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          {navItems
            .filter((item) => !item.hrOnly || isHr)
            .map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-start gap-3 px-3.5 py-3 rounded-lg text-left transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600/20 text-white border border-indigo-500/40'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="text-sm font-medium leading-tight">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.sub}</div>
                  </div>
                </button>
              );
            })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          title="View My Profile"
          className={`w-full text-left rounded-lg p-3 mb-3 transition cursor-pointer flex items-center justify-between ${
            activeTab === 'profile'
              ? 'bg-indigo-600/20 border border-indigo-500/40'
              : 'bg-slate-900 hover:bg-slate-800 border border-transparent'
          }`}
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.fullName}</div>
            <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
            <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-semibold rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
              {user?.role}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}