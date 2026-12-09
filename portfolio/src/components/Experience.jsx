import './Experience.css'

const work = [
  ['Defect similarity search', 'Engineers can search by defect ID or description and review the closest historical matches with a 0–100 relevance score. I built the Flask search API, including null-data handling and structured JSON responses. BM25 and word/character TF-IDF shortlist 20 candidates. Word2Vec, WordNet and summary-weighted scoring help rank the top five, with weak matches filtered out.'],
  ['BaNCS knowledge assistant', 'Our team built a RAG assistant for people working with TCS BaNCS documentation. I developed admin controls for reviewing active users and timestamped question history, and for disabling access. I connected retrieved passages to LLM-generated answers, contributed to the user Q&A workflow and manually checked responses against source documents.'],
  ['Payment processing workflow', [
    'I implemented the human-approval API for the team’s payment-processing workflow.',
    'For payments requiring review, the API recorded the reviewer’s decision before processing continued.',
  ]],
]

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container split">
        <div><p className="eyebrow">Experience</p><h2>At TCS.</h2><p className="side-note">June 2025 – present<br />Gurugram, India</p></div>
        <div className="work">
          <h3>Product Engineer (AI/ML)</h3><p className="employer">Tata Consultancy Services · Financial Services</p>
          <dl>{work.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{Array.isArray(detail) ? <ul className="work-points">{detail.map(point => <li key={point}>{point}</li>)}</ul> : detail}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}
