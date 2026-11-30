import { User, Mail, Building2, Briefcase, MapPin, Shield, CheckCircle2 } from 'lucide-react';

export default function ProfilePage({ user }) {
  const isHr = user?.role === 'ROLE_HR_MANAGER' || user?.role === 'ROLE_ADMIN';

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Employee Profile & Workspace Access</h2>
        <p className="text-sm text-slate-500">
          Official Kadrova directory record and active Role-Based Access Control (RBAC) privileges.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-950 px-6 py-8 flex flex-wrap items-center gap-5">
          <div className="h-16 w-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl font-bold tracking-wide border-2 border-indigo-400">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-bold text-white">{user?.fullName}</h3>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Active Directory Account
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              {user?.designation || (isHr ? 'HR People Operations Lead' : 'Software Engineer')} · {user?.department || (isHr ? 'Human Resources' : 'Engineering')}
            </p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <User className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Full Legal Name</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{user?.fullName}</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Mail className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Corporate Email</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{user?.email}</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Building2 className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Department</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {user?.department || (isHr ? 'Human Resources' : 'Engineering')}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Briefcase className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Designation</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {user?.designation || (isHr ? 'HR Manager' : 'Backend Engineer')}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Assigned Office Location (RAG Scope)</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">{user?.location || 'Bengaluru'}</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Shield className="w-4 h-4 text-indigo-900 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] font-semibold uppercase text-slate-500">Security Role</div>
              <div className="text-sm font-bold text-indigo-950 mt-0.5">{user?.role}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="text-sm font-bold text-slate-900 mb-3">Module Permissions Granted</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Location-Scoped HR Policy Q&A (Module 3)
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Personal 30-60-90 Day Onboarding Roadmap (Module 5A)
          </div>
          {isHr && (
            <>
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Policy Knowledge Base Ingestion & Vector Indexing (Module 3)
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                AI PDF Resume Screening & ATS Leaderboard (Module 4)
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                AI Onboarding Roadmap Generator & Appraisal Calibration (Module 5)
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}