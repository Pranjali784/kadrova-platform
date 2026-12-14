import React, { useRef, useState } from 'react';

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

function hasAllowedExtension(fileName = '') {
  const lower = fileName.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function isLikelyPrintableText(text = '') {
  if (!text) return false;
  const nonPrintable = text.replace(/[\x20-\x7E\r\n\t]/g, '').length;
  return nonPrintable / text.length < 0.08;
}

export default function ResumeAttachmentBar({ resumeText, onChangeResumeText }) {
  const fileInputRef = useRef(null);
  const [driveOpen, setDriveOpen] = useState(false);
  const [driveLink, setDriveLink] = useState('');
  const [driveFileName, setDriveFileName] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  function appendAttachmentNote(noteBlock) {
    const trimmedCurrent = (resumeText || '').trim();
    const nextValue = trimmedCurrent ? `${trimmedCurrent}\n\n${noteBlock}` : noteBlock;
    onChangeResumeText(nextValue);
  }

  async function handleLocalFileChange(e) {
    setErrorMsg('');
    setStatusMsg('');
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!hasAllowedExtension(file.name)) {
      setErrorMsg('Only PDF (.pdf) and Word (.doc, .docx) files are supported.');
      e.target.value = '';
      return;
    }

    let extractedSnippet = '';
    try {
      const rawText = await file.text();
      if (isLikelyPrintableText(rawText)) {
        extractedSnippet = rawText.trim().slice(0, 1800);
      }
    } catch {
      extractedSnippet = '';
    }

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const headerNote = `[Attached Local Resume: ${file.name} (${sizeKb} KB)]`;
    appendAttachmentNote(extractedSnippet ? `${headerNote}\n${extractedSnippet}` : headerNote);
    setStatusMsg(`Attached "${file.name}" from local device.`);
    e.target.value = '';
  }

  function handleAttachDrive(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    const cleanName = driveFileName.trim() || 'Candidate_Resume.pdf';
    const cleanLink = driveLink.trim();

    if (!cleanLink) {
      setErrorMsg('Please enter a valid Google Drive file link.');
      return;
    }

    if (!hasAllowedExtension(cleanName) && !hasAllowedExtension(cleanLink)) {
      setErrorMsg('Please reference a PDF (.pdf) or Word (.doc, .docx) resume in Google Drive.');
      return;
    }

    const note = `[Attached Google Drive Resume: ${cleanName} | Link: ${cleanLink}]`;
    appendAttachmentNote(note);
    setStatusMsg(`Attached "${cleanName}" from Google Drive.`);
    setDriveLink('');
    setDriveFileName('');
    setDriveOpen(false);
  }

  return (
    <div className="resume-attach-box">
      <div className="resume-attach-header">
        <span className="small-text muted">Attach Resume (.pdf, .doc, .docx)</span>
        <div className="resume-attach-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleLocalFileChange}
            className="sr-only-input"
          />
          <button
            type="button"
            className="attach-icon-btn"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            title="Attach resume from local computer (.pdf, .doc, .docx)"
          >
            <svg viewBox="0 0 20 20" className="attach-svg" aria-hidden="true">
              <path
                d="M14.5 9.5l-5.66 5.66a4 4 0 01-5.66-5.66l6.36-6.36a2.5 2.5 0 013.54 3.54L6.72 13.04a1 1 0 01-1.42-1.42l5.66-5.66"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Local File</span>
          </button>

          <button
            type="button"
            className={`attach-icon-btn ${driveOpen ? 'active' : ''}`}
            onClick={() => {
              setDriveOpen((prev) => !prev);
              setErrorMsg('');
            }}
            title="Attach resume from Google Drive (.pdf, .doc, .docx)"
          >
            <svg viewBox="0 0 20 20" className="attach-svg" aria-hidden="true">
              <polygon points="7.5,3 12.5,3 18,12.5 13,12.5" fill="#16a34a" />
              <polygon points="7,3.8 1.5,13.3 4,17.5 9.5,8" fill="#2563eb" />
              <polygon points="4.6,17.5 15.4,17.5 17.8,13.3 7,13.3" fill="#eab308" />
            </svg>
            <span>Google Drive</span>
          </button>
        </div>
      </div>

      {driveOpen && (
        <form className="drive-popover-form" onSubmit={handleAttachDrive}>
          <input
            type="text"
            placeholder="File name (e.g., Ananya_Sharma_Resume.pdf)"
            value={driveFileName}
            onChange={(e) => setDriveFileName(e.target.value)}
          />
          <input
            type="url"
            placeholder="Paste Google Drive share link (.pdf / .doc / .docx)"
            value={driveLink}
            onChange={(e) => setDriveLink(e.target.value)}
            required
          />
          <div className="drive-popover-actions">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setDriveOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary btn-sm">
              Attach Drive File
            </button>
          </div>
        </form>
      )}

      {statusMsg && <div className="attach-feedback success">{statusMsg}</div>}
      {errorMsg && <div className="attach-feedback error">{errorMsg}</div>}
    </div>
  );
}
