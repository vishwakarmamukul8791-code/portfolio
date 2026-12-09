import { resumeUrl } from '../data/profile'
import './ResumePreview.css'

export default function ResumePreview({ dialogRef, visible, onClose }) {
  return (
    <dialog
      className="resume-dialog"
      ref={dialogRef}
      aria-labelledby="resume-title"
      onClose={onClose}
    >
      <div className="resume-bar">
        <h2 id="resume-title">MUKUL · Resume</h2>
        <form method="dialog"><button className="button secondary" autoFocus>Close ×</button></form>
      </div>
      <div className="resume-links">
        <a className="text-link" href={resumeUrl} target="_blank" rel="noreferrer">Open PDF in a new tab ↗</a>
        <a className="text-link" href={resumeUrl} download>Download PDF ↓</a>
      </div>
      {visible && (
        <div className="resume-document" role="region" aria-label="Resume page" tabIndex={0}>
          <img src="/resume-preview.webp" alt="MUKUL's one-page AI/ML resume. The accessible PDF is available above." />
        </div>
      )}
    </dialog>
  )
}
