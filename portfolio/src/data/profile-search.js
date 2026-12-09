const ignore = new Set(('a an the is are was be been being have has had do does did his her he she you your it its this that those there they them at and or of for with about to in from on by me my i mukul what who which where when how why explain tell show give list some any describe know knows use uses used using work worked experience technical details detail more please can could would should hai hain kya ka ke ki bata batao mein kis ne kaunsa').split(' '))

function terms(text) {
  return [...new Set(text.toLowerCase().replace(/['’]s\b/g, '').replaceAll('tf-idf', 'tfidf').match(/[a-z0-9]+(?:@[a-z0-9]+)?/g) || [])]
    .filter(t => !ignore.has(t))
    .map(t => t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t)
}

const publicTopics = new Set(['TCS experience', 'Defect similarity search', 'BaNCS knowledge assistant',
  'TCS payment workflow', 'Independent projects', 'ResolveIQ', 'PayPilot AI', 'Hometown'])
export function readNotes(markdown) {
  return markdown.split(/^## /m).slice(1).flatMap(section => {
    const [title, ...body] = section.trim().split('\n')
    if (!publicTopics.has(title.trim())) return []
    return body.join('\n').trim().split(/\n\s*\n/).filter(Boolean).map(text => ({
      topic: title.trim(), section: title.trim(), text, source: 'Portfolio notes',
    }))
  })
}

// These words can describe a question without naming a skill, person or claim.
const questionWords = new Set(('skill skillset toolkit stack tech technology technologie tool project professional background role job build built know known list share overview summary describe tell name current key main core relevant include including mention capability area programming expertise competency resume portfolio please detail also their language kaun bataiye bataiyein btao dikhao mujhe bare baare kaunse konsi apne').split(' '))

function topicOf(row) {
  const text = (row.topic + ' ' + row.text).toLowerCase()
  if (row.topic === 'Technical skills') return 'skills'
  if (row.topic === 'Independent projects') return 'projects'
  if (row.topic === 'TCS payment workflow' || (row.topic === 'TCS experience' && /payment|human-approval/.test(row.text.toLowerCase()))) return 'tcs-payment'
  if (row.topic === 'TCS experience' && row.source === 'Portfolio notes') return 'tcs'
  if (/resolveiq|rag-based incident/.test(text)) return 'resolveiq'
  if (/paypilot|agentic payment/.test(text)) return 'paypilot'
  if (/bancs|admin controls/.test(text)) return 'bancs'
  if (/defect|shortlisted 20|weak-match/.test(text)) return 'defect'
  return ({ Education:'education', Certifications:'certifications', Profile:'profile',
    Hometown:'hometown', 'TCS experience':'tcs' })[row.topic] || 'work'
}

function requestedTopics(q) {
  const tcs = /\btcs\b|tata consultancy|employer|at work/.test(q)
  const result = []
  if (/paypilot|pay pilot|simulat.*payment/.test(q)) result.push('paypilot')
  if (/resolveiq|resolve iq|incident resolution/.test(q)) result.push('resolveiq')
  if (/bancs|banking document|knowledge assistant/.test(q)) result.push('bancs')
  if (/defect|bug search/.test(q)) result.push('defect')
  if ((tcs || !result.length) && /payment|approval api/.test(q) && !/personal|independent|sandbox|simulation/.test(q)) {
    if (tcs || /approval api/.test(q)) result.push('tcs-payment')
    else if (!result.length) result.push('paypilot','tcs-payment')
  }
  if (result.length) return [...new Set(result)]
  if (/education|qualification|degree|stud(y|ied|ies)|college|university|\b(mca|bca)\b/.test(q)) return ['education']
  if (/certif|nptel|claude|achievement/.test(q)) return ['certifications']
  if (tcs) return ['tcs','defect','bancs','tcs-payment']
  if (/project/.test(q)) return ['projects','resolveiq','paypilot']
  if (/skill|\btech(?:nology|nologies)?\b|technical stack|toolkit|programming language|framework/.test(q)) return ['skills']
  if (/experience|background|summary|introduc|overview|who (?:is|are) (?:mukul|he|you)\b|what does .* do|about mukul|what.*built/.test(q)) return ['profile','tcs','projects']
  return []
}

const privateQuestion = /\b(father|mother|parent|dad|mom|family|brother|sister|favorite|favourite|hobbies|wife|husband|sibling|caste|religion|birthday|birthdate|age|salary|ctc|income|address|street|postal|pincode|postcode|zip|phone|mobile|email|e-mail|contact|number plate|lives|resides|residence|ghar|pita|papa|mata|parivar|shaadi|umar)\b|date of birth|pin code|current location|personal (information|details|data)|where .*stay|where .*based|where .*live|how old|contact details/i
const hometownQuestion = /home\s*town|where (?:is|are) (?:he|you|mukul) (?:originally )?from|where .*grew up|native (?:town|place)|kahan se|kahaan se|गृहनगर/i
const followUp = /\b(it|its|that|this|there|more|they|those|other|also)\b|what (?:stack|tools|technologies|metrics)|how was .*evaluated/i

export const otherPersonMessage = 'I only have sources about Mukul. I don’t have information about that person.'

// Check the subject before looking up skills, employers or places. Those words
// are shared between people and cannot establish that a question is about Mukul.
function asksAboutAnotherPerson(q, previous, vocabulary) {
  if (previous.includes('other-person') && !/\bmukul\b/.test(q) && /\b(he|him|his|she|her|their|they|uska|uski|uske)\b/.test(q)) return true
  const identity = q.match(/\b(?:who (?:is|was)|who['’]s|what do you know about|tell me about)\s+([\p{L}][\p{L}'’-]*)/u)
  const allowed = /^(mukul|he|you|him|yourself|himself|his|your|the|a|an|tcs|tata|resolveiq|paypilot|bancs|ai|ml|rag|nlp|mysql|hybrid|defect|human|work|experience|education|projects?|skills?|certifications?|hometown)$/
  if (identity && !allowed.test(identity[1]) && !vocabulary.has(identity[1])) return true
  const hindi = q.match(/\b(?:kaun|kon|koun) hai ([\p{L}]+)|([\p{L}]+) (?:kaun|kon|koun) (?:hai|hain)\b/u)
  if (hindi && !/^(mukul|ye|woh|vo|aap|tum)$/.test(hindi[1] || hindi[2])) return true
  const owner = q.match(/(?:^|\s)([\p{L}]+)(?:['’]s\s+(?:skills?|projects?|hometown|experience|background|work|resume|qualification)|\s+(?:kaun|kon|koun|ka|ki|ke)\b)/u)
  if (owner && !/^(mukul|us|un|aap|tcs|resolveiq|paypilot|bancs|project|api|search)$/.test(owner[1])) return true
  const where = q.match(/\bwhere (?:is|was|does|did)\s+([\p{L}]+)\b/u)
  return Boolean(where && !allowed.test(where[1]) && !/^(it|this|that|one)$/.test(where[1]))
}

export function createSearch(rows) {
  const documents = rows.filter(row => row.topic && row.text).map(row => {
    const words = terms(row.text)
    return { ...row, group: topicOf(row), words, titleWords: terms(row.topic) }
  })
  const df = new Map()
  for (const row of documents) for (const term of row.words) df.set(term, (df.get(term) || 0) + 1)
  const fallback = { message: 'I couldn’t find that in Mukul’s resume or portfolio notes. Try a project, a technical skill or his role at TCS.', passages: [], groups: [] }
  return (question, previous = []) => {
    const q = question.toLowerCase().trim()
    if (asksAboutAnotherPerson(q, previous, df)) return { message: otherPersonMessage, passages: [], groups: ['other-person'] }
    if (privateQuestion.test(q)) return { ...fallback, message: 'I can share Mukul’s hometown and public professional background. Other personal details are outside this chat.' }
    if (hometownQuestion.test(q)) {
      const passages = documents.filter(row => row.group === 'hometown').slice(0, 1)
      const canQuote = terms(q).every(t => ['home','hometown','town','originally','native','place','grew','up','kahan','kahaan','se'].includes(t))
      return { passages, canQuote, groups: [], message: passages.length ? '' : 'Mukul hasn’t listed his hometown here.' }
    }
    let groups = requestedTopics(q)
    const focusWords = terms(q).filter(t => !['skill','project','tcs','role','personal','independent','stack','tool','technology','technologie'].includes(t))
    if (previous.length && !/\bmukul\b/.test(q) && followUp.test(q) && (!groups.length || groups[0] === 'skills')) groups = previous
    if (/evaluat|benchmark|accuracy|metric/.test(q)) focusWords.push('labeled', 'hit@1', 'mrr@5')
    if (/stack|technolog|built with/.test(q)) focusWords.push('stack')
    const candidates = documents.filter(row => row.group !== 'hometown' && (!groups.length || groups.includes(row.group)))
    const ranked = candidates.map(row => {
      let match = 0
      for (const t of focusWords) {
        const weight = Math.log(1 + (documents.length + 1) / (1 + (df.get(t) || 0)))
        if (row.words.includes(t)) match += weight
        if (row.titleWords.includes(t)) match += 1.5 * weight
      }
      const primary = groups[0] === row.group
      let score = match
      if (groups.length) score += primary ? 3 : 1
      if (row.source === 'Portfolio notes' && primary) score += 0.6
      return { row, score, match }
    }).sort((a,b) => b.score - a.score)
    if (!ranked.length || (!groups.length && ranked[0].match < 1.7)) return fallback
    const querySpecifics = focusWords.filter(t => !['tool', 'know', 'current', 'build', 'built', 'job', 'long', 'responsibilitie', 'tata', 'company', 'career', 'coding', 'professional', 'stack'].includes(t))
    if (/^(does|did|has|is|can)\b/.test(q) && querySpecifics.length && !ranked.some(r => r.match > 0)) return fallback
    const top = ranked[0].score
    const skillOverview = groups[0] === 'skills' && focusWords.every(t => questionWords.has(t))
    const count = skillOverview ? candidates.length : 3
    const passages = ranked.filter(r => r.score >= Math.max(1, top * 0.42)).slice(0, count).map(r => r.row)
    if (!passages.length) return fallback
    // An outage may only surface verbatim evidence when it covers the words
    // identifying the question's subject. An unfamiliar name must not inherit this profile.
    const queryTerms = terms(q)
    const canQuote = queryTerms.every(t => questionWords.has(t) ||
      passages.some(row => row.words.includes(t) || row.titleWords.includes(t) || row.group === t))
    return { passages, canQuote, groups: groups.length ? groups : [passages[0].group], message: '' }
  }
}
