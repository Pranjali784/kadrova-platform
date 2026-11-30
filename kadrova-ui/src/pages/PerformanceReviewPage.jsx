import { useState } from 'react';
import { Award, TrendingUp, Target } from 'lucide-react';
import api from '../api/client';

export default function PerformanceReviewPage() {
  const [form, setForm] = useState({
    employeeEmail: 'aarav@kadrova.ai',
    reviewCycle: 'H2-2026',
    managerNotes:
      'Aarav delivered the authentication migration ahead of schedule and mentored two interns. Needs to improve documentation of architectural decisions before sprint demos.',
    kpiSummary:
      '98% sprint commitment completion, zero P1 production incidents, reduced API p95 latency by 28%.',
  });
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai-hr/performance-review', form);
      setReview(data);
    } catch (err) {
      alert('Failed to generate performance review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">AI Performance Review & OKR Calibration</h2>
        <p className="text-sm text-slate-500">
          Synthesizes manager feedback, sprint KPIs, and MySQL HR profile context into calibrated appraisals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Appraisal Inputs</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee Email</label>
                <input
                  type="email"
                  required
                  value={form.employeeEmail}
                  onChange={(e) => setForm({ ...form, employeeEmail: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Review Cycle</label>
                <input
                  type="text"
                  required
                  value={form.reviewCycle}
                  onChange={(e) => setForm({ ...form, reviewCycle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Manager Raw Notes</label>
              <textarea
                rows={4}
                required
                value={form.managerNotes}
                onChange={(e) => setForm({ ...form, managerNotes: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">KPI & Delivery Metrics</label>
              <textarea
                rows={3}
                required
                value={form.kpiSummary}
                onChange={(e) => setForm({ ...form, kpiSummary: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Award className="w-4 h-4" />
              {loading ? 'Calibrating Appraisal...' : 'Synthesize Calibrated Review'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Calibrated HR Appraisal Record</h3>
          {!review ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              Submit manager observations and KPIs to generate an official appraisal record.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <div className="text-base font-bold text-slate-900">{review.employeeName}</div>
                  <div className="text-xs text-slate-500">Cycle: {review.reviewCycle}</div>
                </div>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                  {review.calibratedRating}
                </span>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                {review.executiveSummary}
              </p>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Key Strengths
                </div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {review.keyStrengths?.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-800 mb-1">Growth Areas</div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {review.growthAreas?.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-lg bg-indigo-50/60 border border-indigo-100">
                <div className="text-xs font-bold text-indigo-950 mb-1.5 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" /> Next Quarter OKRs
                </div>
                <ul className="space-y-1 text-xs text-slate-800">
                  {review.nextQuarterOkrs?.map((okr, i) => (
                    <li key={i}>• {okr}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}