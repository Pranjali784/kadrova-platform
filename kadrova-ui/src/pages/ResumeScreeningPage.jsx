import { useState } from 'react';
import { Upload, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/client';

export default function ResumeScreeningPage() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobTitle, setJobTitle] = useState('Senior Java Backend Engineer');
  const [jobDescription, setJobDescription] = useState(
    'Looking for a Java 21 and Spring Boot backend engineer experienced in REST APIs, Microservices, MySQL, Docker, and Spring Security.'
  );
  const [screening, setScreening] = useState(false);
  const [latestResult, setLatestResult] = useState(null);

  const [searchTitle, setSearchTitle] = useState('Senior Java Backend Engineer');
  const [candidates, setCandidates] = useState([]);

  const handleScreen = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    setScreening(true);
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('jobTitle', jobTitle);
      formData.append('jobDescription', jobDescription);

      const { data } = await api.post('/recruitment/screen', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLatestResult(data);
      fetchCandidates(jobTitle);
    } catch (err) {
      alert('Failed to screen resume. Check backend logs.');
    } finally {
      setScreening(false);
    }
  };

  const fetchCandidates = async (titleToQuery) => {
    const { data } = await api.get('/recruitment/candidates', {
      params: { jobTitle: titleToQuery },
    });
    setCandidates(data);
  };

  const badgeStyle = (rec) => {
    if (rec === 'STRONG_HIRE') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (rec === 'HIRE') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (rec === 'HOLD') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">AI Resume Screening & Candidate Scoring</h2>
        <p className="text-sm text-slate-500">
          Automated PDF parsing and deterministic ATS evaluation persisted in MySQL.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Evaluate Candidate PDF</h3>
          <form onSubmit={handleScreen} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Job Title</label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description</label>
              <textarea
                rows={4}
                required
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Resume (PDF)</label>
              <input
                type="file"
                accept=".pdf"
                required
                onChange={(e) => setResumeFile(e.target.files[0])}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-900 hover:file:bg-indigo-100"
              />
            </div>

            <button
              type="submit"
              disabled={screening}
              className="w-full py-2.5 bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {screening ? 'Analyzing PDF with Gemini...' : 'Run AI Screening'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Latest ATS Evaluation Scorecard</h3>
          {!latestResult ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Upload a PDF resume to generate a structured ATS scorecard.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{latestResult.candidateName}</h4>
                  <p className="text-xs text-slate-500">{latestResult.candidateEmail}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-indigo-950">{latestResult.matchScore}%</div>
                  <span className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded border ${badgeStyle(latestResult.recommendation)}`}>
                    {latestResult.recommendation}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                {latestResult.summary}
              </p>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Matched Skills
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {latestResult.matchedSkills?.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Missing / Gap Skills
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {latestResult.missingSkills?.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-bold text-slate-900">Ranked Candidate Leaderboard</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-64"
            />
            <button
              type="button"
              onClick={() => fetchCandidates(searchTitle)}
              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" /> Load Rankings
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="py-2.5 px-3">Candidate</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Match Score</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-3">Screened By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {candidates.map((c) => (
                <tr key={c.screeningId} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-semibold text-slate-900">
                    {c.candidateName}
                    <div className="text-[11px] font-normal text-slate-500">{c.candidateEmail}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{c.jobTitle}</td>
                  <td className="py-3 px-3 font-bold text-indigo-950">{c.matchScore}%</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${badgeStyle(c.recommendation)}`}>
                      {c.recommendation}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">{c.screenedBy}</td>
                </tr>
              ))}
              {candidates.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    Click "Load Rankings" to view screened candidates for this role.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}