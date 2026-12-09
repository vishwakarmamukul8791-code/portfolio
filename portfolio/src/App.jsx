import { useRef, useState } from 'react'
import ResumePreview from './components/ResumePreview'
import ProfileChat from './components/ProfileChat'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Contact from './components/Contact'

export default function App() {
  const resumeDialog = useRef(null)
  const [viewingResume, setViewingResume] = useState(false)
  const showResume = () => {
    setViewingResume(true)
    resumeDialog.current.showModal()
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar onShowResume={showResume} />
      <main id="main-content">
        <Hero onShowResume={showResume} />
        <Experience />
        <Projects />
        <Skills />
        <About />
      </main>
      <Contact />
      <ProfileChat />
      <ResumePreview dialogRef={resumeDialog} visible={viewingResume} onClose={() => setViewingResume(false)} />
    </>
  )
}
