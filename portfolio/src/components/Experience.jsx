import './Experience.css'

const work = [
  ['Defect similarity search', 'Engineers can search by defect ID or description and review the closest historical matches with a 0–100 relevance score. I built the Flask search API and a three-stage pipeline. BM25 and word/character TF-IDF shortlist 20 candidates. Word2Vec, WordNet and summary-weighted scoring help rank the top five, with weak matches filtered out.'],
  ['BaNCS knowledge assistant', 'Our team built a RAG assistant for people working with TCS BaNCS documentation. I developed admin controls for reviewing active users and timestamped question history, and for disabling access. I also contributed to the user question workflow and manually checked generated answers against the documentation.'],
  ['Interface automation', 'I automated the extraction of interface IDs, message direction, SQL and fixed-size field values from XML into Excel reports. Conditional mappings generated XML and Excel outputs, and a separate conversion generated XSL from Excel data.'],
]

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container split">
        <div><p className="eyebrow">Experience</p><h2>At TCS.</h2><p className="side-note">June 2025 – present<br />Gurugram, India</p></div>
        <div className="work">
          <h3>Product Engineer (AI/ML)</h3><p className="employer">Tata Consultancy Services · Financial Services</p>
          <dl>{work.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}
