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
      {visible && <object className="resume-document" data={resumeUrl} type="application/pdf" aria-label="MUKUL's AI/ML resume">
        <p>Your browser can open the resume in a separate tab. <a className="text-link" href={resumeUrl} target="_blank" rel="noreferrer">View PDF ↗</a></p>
      </object>}
    </dialog>
  )
}
