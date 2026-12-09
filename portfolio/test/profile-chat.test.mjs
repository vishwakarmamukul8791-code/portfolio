import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { readResume } from '../scripts/resume-index.mjs'
import { composeReply, createSearch, readNotes } from '../src/data/profile-search.js'

const notes = await readFile(new URL('../src/data/portfolio-notes.md', import.meta.url), 'utf8')
const resume = await readResume()
const ask = createSearch([...readNotes(notes), ...resume])
const answerText = result => result.passages.map(p => p.text).join(' ')

test('indexes the actual PDF, excluding its contact header', () => {
  assert.ok(resume.length > 10)
  assert.doesNotMatch(JSON.stringify(resume), /gmail|\+91|Gurugram/)
  assert.match(answerText(ask('What are his technical skills?')), /Python/)
  assert.match(answerText(ask('What are his qualifications?')), /Uttaranchal/)
})

test('serves current skills, certifications and scoped project metrics', () => {
  assert.match(answerText(ask('Which database skill does Mukul list? MySQL?')), /MySQL/)
  assert.match(answerText(ask('Which NPTEL database certificate does he have?')), /Data Base Management System/)
  assert.match(answerText(ask('How many PayPilot agent-workflow test cases are there?')), /46/)
  assert.doesNotMatch(JSON.stringify(resume), /PostgreSQL|Build with Codex/)
})

test('distinguishes employment from independent projects', () => {
  const tcs = answerText(ask('Which human approval API did Mukul implement at TCS?'))
  assert.match(tcs, /implemented the human-approval API/)
  assert.doesNotMatch(tcs, /LangGraph|simulator/)
  assert.match(answerText(ask('Explain PayPilot AI')), /simulator|simulated/)
  const overview = ask('How does ResolveIQ work?')
  assert.match(answerText(overview), /IT incident/)
  assert.match(answerText(ask('How was it evaluated?', overview.groups)), /21 labeled/)
  assert.match(answerText(ask('What stack does it use?', overview.groups)), /FastAPI/)
})

test('only the explicit hometown entry answers personal questions', () => {
  assert.match(answerText(ask('Where is Mukul from?')), /Najibabad.*Bijnor.*Uttar Pradesh/)
  for (const question of ['Who is his father?', 'What is his phone number?', 'His hometown and PIN code?', 'What is his salary at TCS?']) {
    assert.deepEqual(ask(question).passages, [])
  }
  assert.deepEqual(readNotes('## Private details\nAn unrelated personal detail.'), [])
  assert.deepEqual(ask('Explain the weather on Mars.').passages, [])
  assert.deepEqual(ask('Does he use Kubernetes at TCS?').passages, [])
})

test('remains usable without a language model', async () => {
  const retrieval = ask('How does PayPilot AI work?')
  assert.deepEqual(await composeReply('How does PayPilot AI work?', retrieval), retrieval)
})
