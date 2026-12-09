import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { readResume } from '../scripts/resume-index.mjs'
import { createSearch, readNotes } from '../src/data/profile-search.js'

import { answerQuestion } from '../server/profile-answer.js'

const notes = await readFile(new URL('../src/data/portfolio-notes.md', import.meta.url), 'utf8')
const resume = await readResume()
const ask = createSearch([...readNotes(notes), ...resume])
const answerText = result => result.passages.map(p => p.text).join(' ')

test('server evidence matches the current resume and approved notes', async () => {
  const packaged = await readFile(new URL('../server/profile-evidence.json', import.meta.url), 'utf8')
  assert.deepEqual(JSON.parse(packaged), [...readNotes(notes), ...resume])
})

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

test('a different person cannot inherit Mukul’s profile or its previous topic', async () => {
  const modelMustNotRun = () => assert.fail('Out-of-scope input reached the model')
  for (const q of ['who is aakash', 'Who is AKASH at TCS?', 'Who is Neha?', 'Tell me about Rahul', 'Aakash ki skills kya hain?', 'Aakash ka hometown?', 'Where is Aakash from?', 'Aakash kaun hai?', "What are Aakash's projects?"]) {
    const answer = await answerQuestion(ask, q, ['resolveiq'], modelMustNotRun)
    assert.match(answer.message, /don’t have information about that person/)
    assert.deepEqual(answer.sources, [])
    assert.deepEqual(ask('What are his skills?', answer.groups).passages, [])
    assert.ok(ask('What are Mukul’s skills?', answer.groups).passages.length)
  }
})

test('returns a grounded model answer with server-validated citations', async () => {
  const q = 'Where is Mukul from?'
  const answer = await answerQuestion(ask, q, [], async (question, previous, evidence) => {
    assert.equal(question, q)
    assert.match(evidence[0].text, /Najibabad/)
    return { answer: 'Mukul is from Najibabad in Bijnor, Uttar Pradesh.', citations: [0] }
  })
  assert.match(answer.message, /Najibabad/)
  assert.deepEqual(answer.sources, ['Portfolio notes · Hometown'])
  for (const output of [{ answer: '', citations: [] }, { answer: 'Unsupported', citations: [999] }]) {
    assert.deepEqual((await answerQuestion(ask, q, [], async () => output)).sources, [])
  }
  const offline = async () => { throw new Error('Provider offline') }
  assert.equal((await answerQuestion(ask, q, [], offline)).mode, 'excerpt')
  assert.deepEqual((await answerQuestion(ask, 'Who is Aakash?', [], offline)).sources, [])
  assert.match((await answerQuestion(ask, 'Does Mukul use Python?', [], offline)).message, /Python/)
})

test('skills can be requested in ordinary English or Hinglish while Gemini is unavailable', async () => {
  const unavailable = async () => { throw new Error('Provider unavailable') }
  for (const question of ['mukul technical skills', "Mukul's technical skills?", 'Mukul ki technical skills batao', 'List his core skills', 'What technologies does Mukul use?']) {
    const reply = await answerQuestion(ask, question, [], unavailable)
    assert.equal(reply.mode, 'excerpt', question)
    assert.deepEqual(reply.sources, ['Resume · Technical skills'])
    for (const skill of ['Python', 'LangChain', 'BM25', 'FastAPI', 'Qdrant']) assert.ok(reply.message.includes(skill), question)
  }
  for (const question of ['Aakash technical skills', 'What skills does Aakash have?', 'Where is Aakash from?', 'Does Mukul use Kubernetes?', 'Mukul salary and skills']) {
    assert.deepEqual((await answerQuestion(ask, question, [], unavailable)).sources, [], question)
  }
})
