import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { readResume } from '../scripts/resume-index.mjs'
import { createSearch, readNotes } from '../src/data/profile-search.js'
import { answerQuestion } from '../server/profile-answer.js'

const allowedContext = new Set(['profile', 'skills', 'projects', 'tcs', 'defect', 'bancs', 'tcs-payment', 'paypilot', 'resolveiq', 'education', 'certifications', 'work', 'other-person'])
let index
function loadIndex() {
  if (!index) {
    index = Promise.all([
      readResume(path.join(process.cwd(), 'public/Mukul_Resume.pdf')),
      readFile(path.join(process.cwd(), 'src/data/portfolio-notes.md'), 'utf8'),
    ]).then(([resume, notes]) => createSearch([...readNotes(notes), ...resume]))
      .catch(error => { index = undefined; throw error })
  }
  return index
}

// Bound model use on each warm function instance. Vercel supplies the visitor IP.
const usage = new Map()
let resetAt = 0
let total = 0
function overLimit(req) {
  if (Date.now() >= resetAt) {
    usage.clear()
    total = 0
    resetAt = Date.now() + 60000
  }
  const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local'
  const count = usage.get(ip) || 0
  if (count >= 15 || total >= 120) return true
  usage.set(ip, count + 1)
  total++
  return false
}

function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(payload))
}

export default async function chat(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { message: 'Submit a question using POST.' })
  }
  if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, { message: 'Send a JSON question.' })
  let payload
  try {
    if (Number(req.headers['content-length']) > 4096) return send(res, 413, { message: 'Please shorten the question.' })
    payload = req.body
    if (payload === undefined) {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (Buffer.byteLength(body) > 4096) return send(res, 413, { message: 'Please shorten the question.' })
      }
      payload = body
    }
    if (typeof payload === 'string') payload = JSON.parse(payload)
  } catch {
    return send(res, 400, { message: 'Please send a valid question.' })
  }
  const question = typeof payload?.question === 'string' ? payload.question.trim() : ''
  if (!question || question.length > 500) return send(res, 400, { message: 'Enter a question of up to 500 characters.' })
  const previous = Array.isArray(payload.previous) ? payload.previous.slice(0, 5).filter(item => allowedContext.has(item)) : []
  if (overLimit(req)) return send(res, 429, { message: 'Too many questions. Please try again in a minute.' })
  try {
    const result = await answerQuestion(await loadIndex(), question, previous)
    return send(res, 200, result)
  } catch (error) {
    // Only the provider status is safe to record. Never log prompts, headers or credentials.
    const code = /^LLM provider returned HTTP (\d{3})$/.exec(error.message)?.[1]
    console.warn('Portfolio chat unavailable', code || 'configuration or connection')
    return send(res, 503, { message: 'The AI assistant is temporarily unavailable. You can still view Mukul’s resume on this page.' })
  }
}
