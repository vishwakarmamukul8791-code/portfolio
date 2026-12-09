import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extractText } from 'unpdf'

// Index the professional sections only. The PDF header contains private contact fields.
export async function readResume() {
  const bytes = await readFile(new URL('../public/Mukul_Resume.pdf', import.meta.url))
  const { text } = await extractText(new Uint8Array(bytes))
  const rows = []
  const sections = ['SUMMARY', 'TECHNICAL SKILLS', 'EXPERIENCE', 'PROJECTS', 'EDUCATION', 'CERTIFICATIONS', 'CERTIFICATIONS AND ACHIEVEMENTS']
  const parts = text.join('\n').split(/^([A-Z][A-Z &/-]{2,})[ \t]*$/gm)
  const titles = {
    SUMMARY: 'Profile', 'TECHNICAL SKILLS': 'Technical skills', EXPERIENCE: 'TCS experience',
    PROJECTS: 'Projects', EDUCATION: 'Education', CERTIFICATIONS: 'Certifications', 'CERTIFICATIONS AND ACHIEVEMENTS': 'Certifications',
  }
  for (let i = 1; i < parts.length; i += 2) {
    const section = parts[i]
    if (!sections.includes(section)) continue
    // Only bullet bodies in Experience, excluding the employer's address/title line.
    let body = parts[i + 1]
    if (section === 'EXPERIENCE') body = body.split('◦').slice(1).join('◦')
    for (const block of body.split('•')) {
      const lines = block.split('◦').map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean)
      let label = titles[section]
      if (section === 'PROJECTS') {
        const [project, stack] = (lines.shift() || '').split(/\s+Stack:/)
        label = project.replace(/\s+(?:Demo\s+)?GitHub$/, '')
        if (stack?.trim()) lines.push('Technology stack — ' + stack.trim() + '.')
      }
      for (const line of lines) {
        if (/@[\w.-]+\.[a-z]+|(?:\+\d[\d ()-]{8,}\d)/i.test(line)) continue
        rows.push({ topic: label, text: line, source: 'Resume', section: titles[section] })
      }
    }
  }
  if (!rows.length) throw new Error('No professional resume sections could be indexed.')
  return rows
}

export function resumeIndexPlugin() {
  const id = 'virtual:professional-resume'
  return {
    name: 'professional-resume',
    resolveId(name) { if (name === id) return '\0' + id },
    async load(name) {
      if (name !== '\0' + id) return
      this.addWatchFile(fileURLToPath(new URL('../public/Mukul_Resume.pdf', import.meta.url)))
      return 'export default ' + JSON.stringify(await readResume())
    },
  }
}
