import './Experience.css'

const work = [
  ['Defect similarity search', 'I built a Flask application that finds earlier defects from a new description. BM25 and word and character TF-IDF shortlist candidates. Word2Vec and WordNet help rank the closest matches for investigation.'],
  ['BaNCS knowledge assistant', 'I contributed to a team-built RAG assistant for banking documentation, working on contextual retrieval and the admin and end-user workflows.'],
  ['Interface automation', 'I used Python to extract interface IDs, message direction and SQL from XML into Excel reports, and to generate XML and XSL from field mappings.'],
]

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container split">
        <div><p className="eyebrow">Experience</p><h2>At TCS.</h2><p className="side-note">June 2025 – present<br />Gurugram, India</p></div>
        <div className="work">
          <h3>Product Engineer, AI/ML</h3><p className="employer">Tata Consultancy Services · Financial Services</p>
          <dl>{work.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}
