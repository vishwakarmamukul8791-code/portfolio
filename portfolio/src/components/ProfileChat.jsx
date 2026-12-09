import { useEffect, useRef, useState } from 'react'
import './ProfileChat.css'

const questions = ['What did Mukul build at TCS?', 'What are his technical skills?', 'How does ResolveIQ work?', 'Where is Mukul from?']

function ChatIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
    <path d="M7 9h10M7 13h7" />
  </svg>
}

export default function ProfileChat() {
  const dialog = useRef(null)
  const log = useRef(null)
  const input = useRef(null)
  const busy = useRef(false)
  const previous = useRef([])
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([])
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, pending])

  async function ask(value) {
    const question = value.trim().slice(0, 500)
    if (!question || busy.current) return
    busy.current = true
    setPending(true)
    setDraft('')
    setMessages(items => [...items, { question }])
    try {
      const reply = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, previous: previous.current }),
        signal: AbortSignal.timeout(22000),
      })
      const answer = await reply.json()
      if (!reply.ok && !answer.message) throw new Error('Chat unavailable')
      previous.current = answer.groups || []
      setMessages(items => [...items, { answer }])
    } catch {
      previous.current = []
      setMessages(items => [...items, { answer: { message: 'The chat couldn’t connect. Please try again.', sources: [] } }])
    } finally {
      busy.current = false
      setPending(false)
      if (dialog.current?.open) input.current?.focus()
    }
  }

  return (
    <>
      <button className="ask-launch" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <ChatIcon /> Ask about Mukul
      </button>
      <dialog ref={dialog} className="ask-dialog" aria-labelledby="ask-title">
        <div className="ask-header">
          <div><h2 id="ask-title">Ask about Mukul</h2><p>Answers from the resume and portfolio notes.</p></div>
          <form method="dialog"><button type="submit" className="ask-close" aria-label="Close chat">×</button></form>
        </div>
        <div ref={log} className="ask-log" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions">
          {messages.length === 0 && <div className="ask-starters">{questions.map(q =>
            <button key={q} type="button" onClick={() => ask(q)}>{q} <span aria-hidden="true">↗</span></button>
          )}</div>}
          {messages.map((item, index) => item.question
            ? <p className="ask-question" key={index}>{item.question}</p>
            : <div className="ask-answer" key={index}>
                {item.answer.mode === 'excerpt' && <small>Showing source excerpts while the AI is offline.</small>}
                {item.answer.message && <p>{item.answer.message}</p>}
                {item.answer.sources?.length > 0 && <small className="ask-sources">{item.answer.sources.join(' / ')}</small>}
              </div>
          )}
          {pending && <p className="ask-status" role="status">Checking the sources…</p>}
        </div>
        <form className="ask-input" onSubmit={event => { event.preventDefault(); ask(draft) }}>
          <label className="ask-input-label" htmlFor="profile-question">Your question</label>
          <input ref={input} id="profile-question" autoComplete="off" value={draft} maxLength={500}
            onChange={event => setDraft(event.target.value)} placeholder="Ask about a skill or project…" />
          <button type="submit" disabled={pending || !draft.trim()} aria-label="Send question">Send ↑</button>
        </form>
      </dialog>
    </>
  )
}
