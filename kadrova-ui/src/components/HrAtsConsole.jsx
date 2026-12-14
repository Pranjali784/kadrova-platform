import React, { useEffect, useState } from 'react';
import { evaluateApplicationAts, fetchAtsReport, fetchJobs } from '../api/kadrovaApi';

export default function HrAtsConsole({ session, onOpenLogin }) {
  const [jobs, setJobs] = useState([]);
  const [records, setRecords] = useState([]);
  const [jobId, setJobId] = useState('');
  const [referralStatus, setReferralStatus] = useState('');
  const [rankByVector, setRankByVector] = useState(false);
  const [loading, setLoading] = useState(false);
  const [evaluatingId, setEvaluatingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isHr = session?.role === 'HR_MANAGER';

  async function loadReport(overrides = {}) {
    if (!isHr) return;
    setLoading(true);
    setError('');
    try {
      const [jobList, reportList] = await Promise.all([
        fetchJobs('', session.token),
        fetchAtsReport(
          {
            jobId: overrides.jobId !== undefined ? overrides.jobId : jobId,
            referralStatus:
              overrides.referralStatus !== undefined ? overrides.referralStatus : referralStatus,
            rankByVector:
              overrides.rankByVector !== undefined ? overrides.rankByVector : rankByVector
          },
          session.token
        )
      ]);
      setJobs(Array.isArray(jobList) ? jobList : []);
      setRecords(Array.isArray(reportList) ? reportList : []);
    } catch (err) {
      setError(err.message || 'Failed to load ATS report.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isHr) {
      loadReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token, session?.role]);

  if (!isHr) {
    return (
      <div className="module-container">
        <div className="card locked-card">
          <h2>HR ATS Console Restricted to HR Managers</h2>
          <p className="muted">
            Candidate AI evaluations, vector similarity rankings, and full referral reports require{' '}
            <strong>HR_MANAGER</strong> privileges.
          </p>
          <button type="button" className="btn-primary" onClick={onOpenLogin}>
            Sign In as HR Manager
          </button>
        </div>
      </div>
    );
  }

  async function handleEvaluate(appId) {
    setEvaluatingId(appId);
    setError('');
    setNotice('');
    try {
      const updated = await evaluateApplicationAts(appId, session.token);
      setNotice(
        `Evaluated Application #${updated.id} (${updated.candidateName}) — Match Score: ${updated.matchScore}/100`
      );
      await loadReport();
    } catch (err) {
      setError(err.message || `Failed to evaluate application #${appId}.`);
    } finally {
      setEvaluatingId(null);
    }
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadReport();
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h1>HR ATS Evaluation & Referral Console</h1>
          <p className="muted">
            Run Gemini AI resume evaluations, inspect pgvector similarity, and filter referred vs. direct applicants.
          </p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form className="card filter-bar" onSubmit={handleFilterSubmit}>
        <div className="form-group compact">
          <label>Job Posting</label>
          <select value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="">All Jobs</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                #{j.id} — {j.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group compact">
          <label>Referral Status</label>
          <select value={referralStatus} onChange={(e) => setReferralStatus(e.target.value)}>
            <option value="">All Applicants</option>
            <option value="REFERRED">REFERRED Only</option>
            <option value="NOT_REFERRED">NOT_REFERRED Only</option>
          </select>
        </div>

        <label className="checkbox-inline">
          <input
            type="checkbox"
            checked={rankByVector}
            disabled={!jobId}
            onChange={(e) => setRankByVector(e.target.checked)}
          />
          <span>Rank by pgvector (requires Job)</span>
        </label>

        <button type="submit" className="btn-primary">
          Apply Filters
        </button>
      </form>

      {loading ? (
        <div className="card muted">Loading ATS candidates...</div>
      ) : records.length === 0 ? (
        <div className="card empty-state">
          <h3>No applications match these filters</h3>
          <p className="muted">Submit applications or referrals first, or widen your filter selection.</p>
        </div>
      ) : (
        <div className="ats-list">
          {records.map((rec) => (
            <div key={rec.id} className="card ats-card">
              <div className="ats-card-head">
                <div>
                  <div className="ats-title-row">
                    <h3>
                      #{rec.id} — {rec.candidateName}
                    </h3>
                    <span className={`badge ${rec.referralStatus === 'REFERRED' ? 'badge-referred' : 'badge-neutral'}`}>
                      {rec.referralStatus}
                    </span>
                    <span className="meta-pill">{rec.applicantType}</span>
                  </div>
                  <div className="muted small-text">
                    {rec.candidateEmail} • Applied to <strong>{rec.jobTitle}</strong> ({rec.jobLocation})
                  </div>
                  {rec.referralStatus === 'REFERRED' && (
                    <div className="referral-banner small-text">
                      Referred by <strong>{rec.referredByEmployeeName}</strong> (ID #{rec.referredByEmployeeId} •{' '}
                      {rec.referredByEmployeeEmail})
                    </div>
                  )}
                </div>

                <div className="ats-score-box">
                  <div className="score-number">
                    {rec.matchScore != null ? `${rec.matchScore}%` : '—'}
                  </div>
                  <div className="muted small-text">
                    Sim: {rec.vectorSimilarity != null ? rec.vectorSimilarity.toFixed(4) : '—'}
                  </div>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    disabled={evaluatingId === rec.id}
                    onClick={() => handleEvaluate(rec.id)}
                  >
                    {evaluatingId === rec.id
                      ? 'Evaluating...'
                      : rec.evaluatedAt
                      ? 'Re-Evaluate AI'
                      : 'Evaluate with AI'}
                  </button>
                </div>
              </div>

              {rec.atsSummary && (
                <div className="ats-details">
                  <p className="ats-summary">{rec.atsSummary}</p>
                  <div className="skills-grid">
                    <div>
                      <strong>Matched Skills:</strong> {rec.matchedSkills || 'None listed'}
                    </div>
                    <div>
                      <strong>Missing / Weak Skills:</strong> {rec.missingSkills || 'None listed'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
