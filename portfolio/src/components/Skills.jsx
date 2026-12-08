import './Skills.css'

const groups = [
  ['Retrieval & evaluation', ['BM25', 'TF-IDF', 'Word2Vec', 'FAISS', 'pgvector', 'RRF', 'Reranking', 'Hit@K']],
  ['Generative & agentic AI', ['RAG', 'Gemini', 'LangGraph', 'Embeddings', 'Tool calling', 'Human approval']],
  ['Backend & data', ['Python', 'Flask', 'FastAPI', 'PostgreSQL', 'SQL', 'pandas', 'XML']],
  ['Application development', ['Java', 'React', 'Git', 'Docker', 'Pytest']],
]

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container split">
        <div><p className="eyebrow">Skills</p><h2>My toolkit.</h2></div>
        <div className="tools-grid">{groups.map(([name, items]) => (
          <div key={name}><h3>{name}</h3><ul className="chips">{items.map(item => <li key={item}>{item}</li>)}</ul></div>
        ))}</div>
      </div>
    </section>
  )
}
