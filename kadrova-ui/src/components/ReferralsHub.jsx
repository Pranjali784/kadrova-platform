import React, { useEffect, useState } from 'react';
import { fetchJobs, fetchMyReferrals, submitEmployeeReferral } from '../api/kadrovaApi';
import ResumeAttachmentBar from './ResumeAttachmentBar';

export default function ReferralsHub({ session, onOpenLogin }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [myReferrals, setMyReferrals] = useState([]);
  const [loadingReferrals, setLoadingReferrals] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const isAuthenticated = Boolean(session?.token) && session?.role !== 'GUEST';

  async function loadInitialData() {
    if (!isAuthenticated) return;
    setLoadingReferrals(true);
    setError('');
    try {
      const [jobsData, referralsData] = await Promise.all([
        fetchJobs('', session.token),
        fetchMyReferrals(session.token)
      ]);
      const list = Array.isArray(jobsData) ? jobsData : [];
      setJobs(list);
      if (list.length > 0 && !selectedJobId) {
        setSelectedJobId(String(list[0].id));
      }
      setMyReferrals(Array.isArray(referralsData) ? referralsData : []);
    } catch (err) {
      setError(err.message || 'Failed to load referrals data.');
    } finally {
      setLoadingReferrals(false);
    }
  }

  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token, session?.role]);

  async function handleSubmitReferral(e) {
    e.preventDefault();
    if (!selectedJobId) {
      setError('Please select a job opening.');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const created = await submitEmployeeReferral(
        {
          jobId: Number(selectedJobId),
          candidateName: candidateName.trim(),
          candidateEmail: candidateEmail.trim(),
          resumeText: resumeText.trim()
        },
        session.token
      );
      setNotice(
        `Referral #${created.id} submitted for ${created.candidateName} (referred by ${created.referredByEmail}).`
      );
      setCandidateName('');
      setCandidateEmail('');
      setResumeText('');
      const updated = await fetchMyReferrals(session.token);
      setMyReferrals(Array.isArray(updated) ? updated : []);
    } catch (err) {
      setError(err.message || 'Failed to submit referral.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="module-container">
        <div className="card locked-card">
          <h2>Employee Referrals Require Sign In</h2>
          <p className="muted">
            Sign in as an EMPLOYEE or HR_MANAGER to submit referrals and view your referral history.
          </p>
          <button type="button" className="btn-primary" onClick={onOpenLogin}>
            Sign In with JWT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h1>Employee Referrals &amp; My Submissions</h1>
          <p className="muted">
            Refer candidates for open roles—your employee ID, name, and email are automatically attached.
          </p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="split-layout">
        <form className="card form-stack" onSubmit={handleSubmitReferral}>
          <h3>Submit a New Referral</h3>

          <div className="form-group">
            <label>Select Job Opening</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              required
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  #{job.id} — {job.title} ({job.location} • {job.visibility})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Candidate Full Name</label>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g., Rohan Verma"
              required
            />
          </div>

          <div className="form-group">
            <label>Candidate Email</label>
            <input
              type="email"
              value={candidateEmail}
              onChange={(e) => setCandidateEmail(e.target.value)}
              placeholder="rohan.verma@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Candidate Resume / Profile</label>
            <ResumeAttachmentBar
              resumeText={resumeText}
              onChangeResumeText={setResumeText}
            />
            <textarea
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Attach a PDF/DOC/DOCX file above or summarize skills, experience, and standout projects..."
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Submitting Referral...' : 'Submit Referral'}
          </button>
        </form>

        <div className="card">
          <div className="card-title-row">
            <h3>My Submitted Referrals ({myReferrals.length})</h3>
            <button type="button" className="btn-secondary btn-sm" onClick={loadInitialData}>
              Refresh
            </button>
          </div>

          {loadingReferrals ? (
            <p className="muted">Loading your referrals...</p>
          ) : myReferrals.length === 0 ? (
            <p className="muted">You haven&apos;t submitted any referrals yet.</p>
          ) : (
            <div className="referral-list">
              {myReferrals.map((ref) => (
                <div key={ref.id} className="referral-item">
                  <div className="referral-item-top">
                    <strong>{ref.candidateName}</strong>
                    <span className="badge badge-referred">REFERRED</span>
                  </div>
                  <div className="small-text muted">
                    {ref.candidateEmail} • Job #{ref.jobId} ({ref.jobTitle || 'Role'})
                  </div>
                  <div className="small-text">
                    Status: <strong>{ref.status}</strong>
                  </div>
                  {(ref.matchScore !== null && ref.matchScore !== undefined) && (
                    <div className="score-strip">
                      <span>Match Score: <strong>{ref.matchScore}</strong></span>
                      {ref.similarityScore !== null && ref.similarityScore !== undefined && (
                        <span>Similarity: <strong>{Number(ref.similarityScore).toFixed(3)}</strong></span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
