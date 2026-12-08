import { useEffect, useRef, useState } from 'react'
import './Navbar.css'

const links = [['Experience', '#experience'], ['Projects', '#projects'], ['Skills', '#skills'], ['About', '#about'], ['Contact', '#contact']]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  useEffect(() => {
    if (!open) return
    const onEscape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const wide = window.matchMedia('(min-width: 801px)')
    const closeOnDesktop = event => { if (event.matches) setOpen(false) }
    window.addEventListener('keydown', onEscape)
    wide.addEventListener('change', closeOnDesktop)
    return () => {
      window.removeEventListener('keydown', onEscape)
      wide.removeEventListener('change', closeOnDesktop)
    }
  }, [open])

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a className="wordmark" href="#top" aria-label="Mukul, back to top" onClick={() => setOpen(false)}>Mukul<span>.</span></a>
        <button ref={toggle} className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? 'Close ×' : 'Menu ☰'}</button>
        <nav id="site-nav" className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <a className="nav-resume" href="/Mukul_Resume.pdf" download>Resume ↓</a>
      </div>
    </header>
  )
}
