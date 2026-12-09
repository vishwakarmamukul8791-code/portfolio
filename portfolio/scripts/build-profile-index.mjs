import { readFile, writeFile } from 'node:fs/promises'
import { readResume } from './resume-index.mjs'
import { readNotes } from '../src/data/profile-search.js'

const notes = await readFile(new URL('../src/data/portfolio-notes.md', import.meta.url), 'utf8')
const rows = [...readNotes(notes), ...await readResume()]
await writeFile(new URL('../server/profile-evidence.json', import.meta.url), JSON.stringify(rows, null, 2) + '\n')
