import { useEffect, useRef } from 'react'
import { leetcodeUrl, resumeUrl } from '../data/profile'
import './Hero.css'

function RetrievalIllustration() {
  const canvas = useRef(null)

  useEffect(() => {
    const element = canvas.current
    const ctx = element.getContext('2d')
    if (!ctx) return

    // Two intersecting families of rings form a toroidal mesh in perspective.
    function draw() {
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      element.width = Math.round(width * ratio)
      element.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const scale = Math.min(width / 4.9, height / 3.35)
      function point(u, v) {
        const twist = v + 2 * u
        const radius = 1.24 + (0.37 + 0.13 * Math.cos(3 * u)) * Math.cos(twist)
        const x = radius * Math.cos(u)
        const y = radius * Math.sin(u)
        const z = 0.48 * Math.sin(twist) + 0.45 * Math.sin(2 * u)
        const tiltedY = y * 0.55 - z * 0.84
        return [
          width / 2 + scale * (x * 0.91 + tiltedY * 0.41),
          height / 2 + scale * (-x * 0.41 + tiltedY * 0.91),
        ]
      }
      const tau = 2 * Math.PI
      for (let ring = 0; ring < 144; ring++) {
        const u = ring * tau / 144
        const warm = (1 + Math.cos(u - 0.5)) / 2
        ctx.strokeStyle = 'rgba(' + [172 + Math.round(80 * warm), 156 - Math.round(22 * warm), 245 - Math.round(150 * warm), 0.84].join(',') + ')'
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let step = 0; step <= 48; step++) {
          const [x, y] = point(u, step * tau / 48)
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }
    const observer = new ResizeObserver(draw)
    observer.observe(element)
    draw()
    return () => observer.disconnect()
  }, [])

  return (
    <figure className="retrieval-art">
      <div className="art-label"><span className="art-light" />Hybrid retrieval</div>
      <canvas aria-hidden="true" ref={canvas} />
      <figcaption><span>ResolveIQ</span><span>BM25 + vector search</span></figcaption>
    </figure>
  )
}

export default function Hero({ onShowResume }) {
  return (
    <section id="top" className="hero">
      <div className="container hero-layout">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> AI / ML engineer at TCS</p>
          <h1>MUKUL</h1>
          <p className="hero-intro">At TCS, I build tools that help engineers find similar defects and answers in banking documentation. My independent projects explore hybrid retrieval, payment agents and Python automation.</p>
          <div className="actions">
            <a className="button primary" href="#projects">Explore my work <span aria-hidden="true">↓</span></a>
            <button className="button secondary" type="button" aria-haspopup="dialog" onClick={onShowResume}>View resume</button>
            <a className="text-link" href={resumeUrl} download>Download resume <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-meta"><span>Gurugram, India</span><a href="https://github.com/vishwakarmamukul8791-code">GitHub ↗</a><a href="https://www.linkedin.com/in/mukul-s-8s677/">LinkedIn ↗</a><a href={leetcodeUrl}>LeetCode ↗</a></div>
        </div>
        <RetrievalIllustration />
      </div>
    </section>
  )
}
