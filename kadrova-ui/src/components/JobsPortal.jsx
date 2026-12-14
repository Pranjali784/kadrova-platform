import React, { useEffect, useMemo, useState } from 'react';
import { applyForJob, createJobPosting, fetchJobs } from '../api/kadrovaApi';
import ResumeAttachmentBar from './ResumeAttachmentBar';

export default function JobsPortal({ session, onOpenLogin }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [filterOpen, setFilterOpen] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  const [applyingJob, setApplyingJob] = useState(null);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [jobLocation, setJobLocation] = useState('BENGALURU');
  const [visibility, setVisibility] = useState('EXTERNAL');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [description, setDescription] = useState('');
  const [creatingJob, setCreatingJob] = useState(false);

  const isHr = session?.role === 'HR_MANAGER';
  const isGuest = !session || session.role === 'GUEST';
  const hasSignedInAccount = Boolean(session?.token) && session?.role !== 'GUEST';

  async function loadJobs(loc = locationFilter) {
    setLoading(true);
    setError('');
    try {
      const data = await fetchJobs(loc, session?.token || null);
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load job listings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs(locationFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token, session?.role]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (locationFilter.trim()) count += 1;
    if (!isGuest && visibilityFilter !== 'ALL') count += 1;
    if (departmentFilter.trim()) count += 1;
    if (skillFilter.trim()) count += 1;
    return count;
  }, [locationFilter, visibilityFilter, departmentFilter, skillFilter, isGuest]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (!isGuest && visibilityFilter !== 'ALL' && job.visibility !== visibilityFilter) {
        return false;
      }
      if (
        departmentFilter.trim() &&
        !(job.department || '').toLowerCase().includes(departmentFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (skillFilter.trim()) {
        const needle = skillFilter.trim().toLowerCase();
        const hay = `${job.requiredSkills || ''} ${job.title || ''} ${job.description || ''}`.toLowerCase();
        if (!hay.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, isGuest, visibilityFilter, departmentFilter, skillFilter]);

  function handleClearFilters() {
    setLocationFilter('');
    setVisibilityFilter('ALL');
    setDepartmentFilter('');
    setSkillFilter('');
    loadJobs('');
  }

  function handleApplyClick(job) {
    setNotice('');
    setError('');
    if (!hasSignedInAccount) {
      onOpenLogin();
      return;
    }
    setApplyingJob(job);
    setCandidateName(session?.fullName || '');
    setCandidateEmail(session?.email || '');
    setResumeText('');
  }

  async function handleApplySubmit(e) {
    e.preventDefault();
    if (!applyingJob) return;
    setSubmittingApp(true);
    setError('');
    try {
      const res = await applyForJob(
        applyingJob.id,
        {
          candidateName: candidateName.trim(),
          candidateEmail: candidateEmail.trim(),
          resumeText: resumeText.trim()
        },
        session?.token || null
      );
      setNotice(
        `Application #${res.id} submitted for "${applyingJob.title}" (${res.applicantType}).`
      );
      setApplyingJob(null);
    } catch (err) {
      setError(err.message || 'Application submission failed.');
    } finally {
      setSubmittingApp(false);
    }
  }

  async function handleCreateJob(e) {
    e.preventDefault();
    setCreatingJob(true);
    setError('');
    setNotice('');
    try {
      const created = await createJobPosting(
        {
          title: title.trim(),
          department: department.trim(),
          location: jobLocation.trim().toUpperCase(),
          visibility,
          requiredSkills: requiredSkills.trim(),
          description: description.trim()
        },
        session.token
      );
      setNotice(`Created ${created.visibility} job #${created.id}: ${created.title}`);
      setTitle('');
      setRequiredSkills('');
      setDescription('');
      setShowCreateForm(false);
      await loadJobs(locationFilter);
    } catch (err) {
      setError(err.message || 'Failed to create job posting.');
    } finally {
      setCreatingJob(false);
    }
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h1>{isGuest ? 'External Career Portal' : 'Internal & External Job Portal'}</h1>
          <p className="muted">
            {isGuest
              ? 'Explore active EXTERNAL openings freely. Sign in when you are ready to apply or access INTERNAL roles.'
              : 'Viewing active EXTERNAL and INTERNAL openings available to your role.'}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`btn-secondary filter-toggle-btn ${filterOpen ? 'is-open' : ''}`}
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
          >
            <span>Filters</span>
            {activeFilterCount > 0 && <span className="filter-count-pill">{activeFilterCount}</span>}
            <span className="chevron">{filterOpen ? '▴' : '▾'}</span>
          </button>

          {isHr && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowCreateForm((prev) => !prev)}
            >
              {showCreateForm ? 'Close Job Form' : '+ Post Job'}
            </button>
          )}
        </div>
      </div>

      {filterOpen && (
        <div className="card filter-drawer">
          <div className="filter-drawer-grid">
            <div className="form-group">
              <label>Location (Server Query)</label>
              <input
                type="text"
                placeholder="e.g., BENGALURU or REMOTE"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              />
            </div>

            {!isGuest && (
              <div className="form-group">
                <label>Visibility</label>
                <select
                  value={visibilityFilter}
                  onChange={(e) => setVisibilityFilter(e.target.value)}
                >
                  <option value="ALL">All Visible (EXTERNAL + INTERNAL)</option>
                  <option value="EXTERNAL">EXTERNAL Only</option>
                  <option value="INTERNAL">INTERNAL Only</option>
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Department</label>
              <input
                type="text"
                placeholder="e.g., Core Platform, Infrastructure"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Skill / Keyword</label>
              <input
                type="text"
                placeholder="e.g., Java 21, Kafka, PostgreSQL"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-drawer-footer">
            <button type="button" className="btn-secondary btn-sm" onClick={handleClearFilters}>
              Reset All
            </button>
            <button type="button" className="btn-primary btn-sm" onClick={() => loadJobs(locationFilter)}>
              Apply Location &amp; Filters
            </button>
          </div>
        </div>
      )}

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {isHr && showCreateForm && (
        <form className="card form-stack" onSubmit={handleCreateJob}>
          <h3>Publish New Job Posting</h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Job Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Backend Engineer (Java 21 / Spring Boot)"
                required
              />
            </div>
            <div className="form-group">
              <label>Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={jobLocation}
                onChange={(e) => setJobLocation(e.target.value)}
                placeholder="BENGALURU or REMOTE"
                required
              />
            </div>
            <div className="form-group">
              <label>Visibility</label>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option value="EXTERNAL">EXTERNAL (Public / Guest + Employees)</option>
                <option value="INTERNAL">INTERNAL (Employees &amp; HR Only)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Required Skills (comma-separated)</label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              placeholder="Java 21, Spring Boot, MySQL, PostgreSQL, Microservices"
            />
          </div>

          <div className="form-group">
            <label>Role Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe responsibilities, architecture expectations, and deliverables..."
              required
            />
          </div>

          <div className="form-end">
            <button type="submit" className="btn-primary" disabled={creatingJob}>
              {creatingJob ? 'Publishing...' : 'Publish Job'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="card muted">Loading jobs...</div>
      ) : filteredJobs.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching active job openings</h3>
          <p className="muted">Try adjusting or resetting your filter criteria.</p>
          {activeFilterCount > 0 && (
            <button type="button" className="btn-secondary btn-sm" onClick={handleClearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="cards-grid">
          {filteredJobs.map((job) => (
            <div key={job.id} className="card job-card">
              <div className="job-card-top">
                <span
                  className={`badge ${
                    job.visibility === 'INTERNAL' ? 'badge-internal' : 'badge-external'
                  }`}
                >
                  {job.visibility}
                </span>
                <span className="meta-pill">{job.location}</span>
              </div>

              <h3>{job.title}</h3>
              <div className="job-dept">
                {job.department} • Job #{job.id}
              </div>
              <p className="job-desc">{job.description}</p>

              {job.requiredSkills && (
                <div className="skills-box">
                  <strong>Skills:</strong> {job.requiredSkills}
                </div>
              )}

              <div className="job-card-footer">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleApplyClick(job)}
                >
                  {hasSignedInAccount ? 'Apply Now' : 'Sign In to Apply'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {applyingJob && (
        <div className="modal-backdrop" onClick={() => setApplyingJob(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Apply: {applyingJob.title}</h2>
                <p className="muted">
                  {applyingJob.location} • {applyingJob.visibility}
                </p>
              </div>
              <button className="btn-ghost" onClick={() => setApplyingJob(null)} type="button">
                ✕
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="form-stack">
              <div className="form-group">
                <label>Candidate Full Name</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Candidate Email</label>
                <input
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Resume / Experience Summary</label>
                <ResumeAttachmentBar
                  resumeText={resumeText}
                  onChangeResumeText={setResumeText}
                />
                <textarea
                  rows={5}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Attach a PDF/DOC/DOCX file above or paste candidate resume text, experience, and skills..."
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setApplyingJob(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submittingApp}>
                  {submittingApp ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
