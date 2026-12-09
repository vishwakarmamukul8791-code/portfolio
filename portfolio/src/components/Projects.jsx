import { useState } from 'react'
import { projects } from '../data/projects'
import SystemDiagram, { ProjectMark } from './SystemDiagram'
import './Projects.css'

export default function Projects() {
  const [active, setActive] = useState(projects[0])
  return (
    <section id="projects" className="section projects">
      <div className="container">
        <p className="eyebrow">Independent projects</p><h2>Selected work.</h2>
        <div className="project-layout">
          <div className="project-selector" role="group" aria-label="Choose a project">
            {projects.map(project => (
              <button type="button" key={project.id} aria-pressed={active.id === project.id} onClick={() => setActive(project)}>
                <ProjectMark kind={project.id} /><span><strong>{project.name}</strong><small>{project.category}</small></span>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          <article className="project-sheet" aria-label={active.name}>
            <div className="project-summary"><h3>{active.name}</h3><p>{active.description}</p></div>
            <div className="diagram-box"><SystemDiagram project={active} /></div>
            <p className="project-note">{active.note}</p>
            <dl className="project-facts">{active.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <ul className="chips" aria-label="Project technologies">{active.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <div className="actions">
              {active.demo && <a className="button primary" href={active.demo}>Open demo ↗</a>}
              <a className="text-link" href={active.repo}>GitHub ↗</a><a className="text-link" href={active.architecture}>Architecture ↗</a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
