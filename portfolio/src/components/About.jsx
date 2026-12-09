import './About.css'

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container split">
        <div><p className="eyebrow">About me</p><h2>Background.</h2></div>
        <div>
          <p className="about-intro">I’m a product engineer based in Gurugram. Working with historical defects got me interested in how search systems decide which results deserve an engineer’s attention.</p>
          <p className="about-copy">In my own projects I explore that question through hybrid retrieval, cited answers and evaluations. I also build agent workflows where a person can review a proposed action before it runs.</p>
          <h3 className="study-heading">Education</h3>
          <ul className="study">
            <li><div><strong>Master of Computer Applications</strong><small>Uttaranchal University, Dehradun</small></div><span>2026–2028 · Expected</span></li>
            <li><div><strong>Bachelor of Computer Applications</strong><small>Uttaranchal University, Dehradun</small></div><span>2021–2024</span></li>
          </ul>
          <h3 className="study-heading certifications-heading">Certifications</h3>
          <ul className="study">
            <li><strong>Claude Certified Architect – Professional</strong></li>
            <li><strong>Claude Certified Developer – Foundations</strong></li>
            <li><strong>Build with Codex</strong><span>GeeksforGeeks in collaboration with OpenAI</span></li>
            <li><strong>Data Structure and Algorithms Using Java</strong><span>NPTEL · Elite, 72%</span></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
