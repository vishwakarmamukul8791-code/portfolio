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

test('live adapter uses Gemini first and recovers from a provider outage before quoting the resume', async t => {
  const geminiKey = process.env.GEMINI_API_KEY
  const gatewayKey = process.env.AI_GATEWAY_API_KEY
  process.env.GEMINI_API_KEY = 'test-direct'
  process.env.AI_GATEWAY_API_KEY = 'test-gateway'
  t.after(() => {
    if (geminiKey === undefined) delete process.env.GEMINI_API_KEY
    else process.env.GEMINI_API_KEY = geminiKey
    if (gatewayKey === undefined) delete process.env.AI_GATEWAY_API_KEY
    else process.env.AI_GATEWAY_API_KEY = gatewayKey
  })
  const calls = []
  let directStatus = 200
  let gatewayStatus = 200
  const output = JSON.stringify({ answer: 'Mukul works with Python.', citations: [0] })
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const host = new URL(url).hostname
    calls.push(host)
    if (host === 'generativelanguage.googleapis.com') {
      assert.match(String(url), /:generateContent$/)
      const body = JSON.parse(options.body)
      assert.equal(body.generationConfig.responseMimeType, 'application/json')
      assert.match(body.contents[0].parts[0].text, /Mukul technical skills/)
      assert.equal(new Headers(options.headers).get('x-goog-api-key'), 'test-direct')
      return Response.json(directStatus === 200 ? { candidates: [{ content: { parts: [{ text: output }] } }] }
        : { error: { code: directStatus, message: 'Unavailable' } }, { status: directStatus })
    }
    assert.equal(host, 'ai-gateway.vercel.sh')
    assert.equal(new Headers(options.headers).get('authorization'), 'Bearer test-gateway')
    return Response.json({ choices: [{ message: { content: output } }] }, { status: gatewayStatus })
  })
  const askSkills = () => answerQuestion(ask, 'Mukul technical skills', [])
  const direct = await askSkills()
  assert.equal(direct.mode, 'model')
  assert.equal(direct.provider, 'gemini-direct')
  assert.deepEqual(calls.splice(0), ['generativelanguage.googleapis.com'])
  directStatus = 503
  const recovered = await askSkills()
  assert.equal(recovered.mode, 'model')
  assert.equal(recovered.provider, 'vercel-gateway')
  assert.deepEqual(recovered.sources, ['Resume · Technical skills'])
  assert.deepEqual(calls.splice(0), ['generativelanguage.googleapis.com', 'ai-gateway.vercel.sh'])
  gatewayStatus = 503
  assert.equal((await askSkills()).mode, 'excerpt')
  assert.deepEqual(calls, ['generativelanguage.googleapis.com', 'ai-gateway.vercel.sh'])
})

test('experience follow-ups use the employment dates even if generation fails', async () => {
  let date = new Date('2026-12-11T00:00:00Z')
  const search = createSearch([...readNotes(notes), ...resume], () => date)
  const rag = search('mukul know rag?')
  const offline = async () => { throw new Error('offline') }
  for (const question of ['how many experience he have', 'How many years of work experience does he have?', 'How long has he been at TCS?', 'Mukul ke paas kitne saal ka experience hai?']) {
    const answer = await answerQuestion(search, question, rag.groups, offline)
    assert.match(answer.message, /1 year and 6 months/, question)
    assert.match(answer.message, /June 2025/)
    assert.deepEqual(answer.sources, ['Portfolio notes · TCS experience'])
    assert.equal(answer.provider, undefined)
  }
  date = new Date('2027-06-01T00:00:00Z')
  assert.match((await answerQuestion(search, 'how much experience?', [], offline)).message, /about 2 years/)
  const skill = await answerQuestion(search, 'How many years of RAG experience does he have?', rag.groups, offline)
  assert.match(skill.message, /does not specify/)
  assert.doesNotMatch(skill.message, /June 2025|2 years/)
  for (const q of ['How much experience does Aakash have?', 'How many years of Java experience does he have?']) {
    assert.deepEqual((await answerQuestion(search, q, [], offline)).sources, [])
  }
  assert.deepEqual((await answerQuestion(search, 'how many experience he have', ['other-person'], offline)).sources, [])
  assert.equal(search('How many projects did he work on at TCS?').duration, undefined)
})

test('recruiter prompts select a specific published answer, including the reported wording', async () => {
  const offline = async () => { throw new Error('offline') }
  for (const [q, detail] of [
    ['who we should hire mukul', /19 times/],
    ['Mukul ko kyu hire karna chahiye?', /ResolveIQ/],
    ['Tell me about yourself', /Product Engineer/],
    ["What are Mukul's strengths?", /Flask|search API/],
    ['teamwork ka example do', /BaNCS/],
    ['How do you measure success?', /21 labeled/],
    ['What roles are you looking for?', /AI\/ML/],
  ]) {
    const reply = await answerQuestion(ask, q, [], offline)
    assert.match(reply.message, detail, q)
    assert.equal(reply.sources.length, 1, q)
  }
  for (const q of ['Why should we hire Aakash?', 'Why should we hire Mukul or Aakash?', 'What are Neha’s strengths?']) {
    assert.deepEqual((await answerQuestion(ask, q, [], offline)).sources, [], q)
  }
  assert.deepEqual((await answerQuestion(ask, 'Why should we hire him?', ['other-person'], offline)).sources, [])
})

test('general TCS questions include the role and a contribution for every project', async () => {
  for (const q of ['Tell me about Mukul’s TCS experience.', 'What did Mukul build at TCS?', 'TCS mein kya kaam kiya?', 'Walk me through his work experience at Tata Consultancy Services']) {
    const result = ask(q)
    assert.equal(result.overview, true, q)
    assert.equal(result.passages.length, 4, q)
    const reply = await answerQuestion(ask, q, [], async () => ({ answer: 'He worked on search.', citations: [0] }))
    for (const fact of [/June 2025/, /Gurugram/, /Product Engineer/, /shortlist 20/, /top five/, /timestamped search history/, /human-approval API/]) {
      assert.match(reply.message, fact, q)
    }
    assert.equal(reply.sources.length, 4)
    assert.doesNotMatch(reply.message, /ResolveIQ|PayPilot/)
  }
  const narrow = ask('What did he build for BaNCS at TCS?')
  assert.deepEqual(narrow.groups, ['bancs'])
  assert.doesNotMatch(answerText(narrow), /human-approval API/)
  assert.equal(ask('Did Mukul use Kubernetes at TCS?').passages.length, 0)
})
