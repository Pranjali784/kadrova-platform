import React, { useState } from 'react';
import { askPolicyQuestion, ingestPolicyDocument } from '../api/kadrovaApi';

export default function PolicyRagWorkspace({ session, onOpenLogin }) {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState([]);

  // HR Policy Ingestion state
  const [policyLocation, setPolicyLocation] = useState('BENGALURU');
  const [policyTitle, setPolicyTitle] = useState('');
  const [policyContent, setPolicyContent] = useState('');
  const [ingesting, setIngesting] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const canAsk = session && (session.role === 'EMPLOYEE' || session.role === 'HR_MANAGER');
  const isHr = session?.role === 'HR_MANAGER';

  if (!canAsk) {
    return (
      <div className="module-container">
        <div className="card locked-card">
          <h2>HR Policy Assistant Requires Employee Sign-In</h2>
          <p className="muted">
            Policy RAG answers are strictly isolated by employee location and available to{' '}
            <strong>EMPLOYEE</strong> and <strong>HR_MANAGER</strong> roles.
          </p>
          <button type="button" className="btn-primary" onClick={onOpenLogin}>
            Sign In with Employee Account
          </button>
        </div>
      </div>
    );
  }

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setError('');
    try {
      const res = await askPolicyQuestion(question.trim(), session.token);
      const answerText =
        typeof res === 'string'
          ? res
          : res.answer || res.response || res.message || JSON.stringify(res, null, 2);

      const sources =
        res && typeof res === 'object' ? res.sources || res.citations || res.chunks || null : null;

      setQaHistory((prev) => [
        {
          id: Date.now(),
          question: question.trim(),
          location: (res && res.location) || session.location || 'SCOPED',
          answer: answerText,
          sources
        },
        ...prev
      ]);
      setQuestion('');
    } catch (err) {
      setError(err.message || 'Failed to query policy RAG.');
    } finally {
      setAsking(false);
    }
  }

  async function handleIngest(e) {
    e.preventDefault();
    setIngesting(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        location: policyLocation.trim().toUpperCase(),
        title: policyTitle.trim(),
        content: policyContent.trim()
      };
      const res = await ingestPolicyDocument(payload, session.token);
      const msg =
        (res && typeof res === 'object' && res.message) ||
        `Policy ingested for location ${payload.location}.`;
      setNotice(msg);
      setPolicyTitle('');
      setPolicyContent('');
    } catch (err) {
      setError(err.message || 'Policy ingestion failed.');
    } finally {
      setIngesting(false);
    }
  }

  return (
    <div className="module-container">
      <div className="module-header">
        <div>
          <h1>HR Policy Assistant (Location-Isolated RAG)</h1>
          <p className="muted">
            Queries are automatically scoped to your work location{' '}
            {session.location ? <strong>({session.location})</strong> : '(per JWT profile)'}.
          </p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className={isHr ? 'split-layout' : 'single-column-layout'}>
        <div className="card form-stack">
          <h3>Ask a Policy Question</h3>
          <form onSubmit={handleAsk} className="form-stack">
            <div className="form-group">
              <label>Your Question</label>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., How many casual leaves and mandatory office days do I get?"
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={asking}>
              {asking ? 'Searching Policy Vectors...' : 'Ask'}
            </button>
          </form>

          <div className="qa-thread">
            {qaHistory.map((item) => (
              <div key={item.id} className="qa-entry">
                <div className="qa-q">
                  <span>Q: {item.question}</span>
                  <span className="meta-pill">{item.location}</span>
                </div>
                <div className="qa-a">{item.answer}</div>
                {Array.isArray(item.sources) && item.sources.length > 0 && (
                  <div className="muted small-text">
                    Sources: {item.sources.map((s) => (typeof s === 'string' ? s : s.title || s.source || JSON.stringify(s))).join(' • ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {isHr && (
          <form className="card form-stack" onSubmit={handleIngest}>
            <h3>Ingest Location Policy Document (HR)</h3>

            <div className="form-group">
              <label>Target Location</label>
              <input
                type="text"
                value={policyLocation}
                onChange={(e) => setPolicyLocation(e.target.value)}
                placeholder="BENGALURU or REMOTE"
                required
              />
            </div>

            <div className="form-group">
              <label>Policy Title</label>
              <input
                type="text"
                value={policyTitle}
                onChange={(e) => setPolicyTitle(e.target.value)}
                placeholder="e.g., Leave & Hybrid Work Policy 2026"
                required
              />
            </div>

            <div className="form-group">
              <label>Policy Text</label>
              <textarea
                rows={6}
                value={policyContent}
                onChange={(e) => setPolicyContent(e.target.value)}
                placeholder="Paste full HR policy guidelines to embed into pgvector..."
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={ingesting}>
              {ingesting ? 'Embedding & Ingesting...' : 'Ingest Policy'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
