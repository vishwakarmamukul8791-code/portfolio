import retrievalArt from '../assets/retrieval-hero.webp'
import { leetcodeUrl, resumeUrl } from '../data/profile'
import './Hero.css'

export default function Hero({ onShowResume }) {
  return (
    <section id="top" className="hero">
      <div className="container hero-layout">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> AI / ML engineer at TCS</p>
          <h1>MUKUL</h1>
          <p className="hero-intro">A new bug can have a long history. At TCS, I build tools that help engineers find similar defects and trace answers to the right passage in banking documentation.</p>
          <div className="actions">
            <a className="button primary" href="#experience">Explore my work <span aria-hidden="true">↓</span></a>
            <button className="button secondary" type="button" aria-haspopup="dialog" onClick={onShowResume}>View resume</button>
            <a className="text-link" href={resumeUrl} download>Download resume <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-meta"><span>Gurugram, India</span><a href="https://github.com/vishwakarmamukul8791-code">GitHub ↗</a><a href="https://www.linkedin.com/in/mukul-s-8s677/">LinkedIn ↗</a><a href={leetcodeUrl}>LeetCode ↗</a></div>
        </div>
        <figure className="retrieval-art">
          <img src={retrievalArt} alt="A highlighted passage on a glass document selected from a stack." fetchPriority="high" />
          <div className="art-label"><span className="art-light" />Hybrid retrieval</div>
          <figcaption><span>ResolveIQ</span><span>BM25 + vector search</span></figcaption>
        </figure>
      </div>
    </section>
  )
}
