import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from './api.js'
import { DeleteButton, Heading, Loading, useLoad, when } from './parts.jsx'

const tabs = [['', 'All'], ['new', 'New'], ['read', 'Read'], ['done', 'Done']]
const mail = (m) => `mailto:${encodeURIComponent(m.email).replace('%40', '@')}`

export default function Messages({ onRead }) {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const { data, error, reload, setData } = useLoad(`messages?status=${status}&page=${page}`)
  const [open, setOpen] = useState(() => Number(params.get('open')) || null)
  const [problem, setProblem] = useState('')
  const marked = useRef(new Set())

  async function mark(message, next) {
    setProblem('')
    try {
      await api('PUT', `messages/${message.id}`, { status: next })
      setData({ ...data, items: data.items.map((m) => (m.id === message.id ? { ...m, status: next } : m)) })
      if (message.status === 'new') onRead()
    } catch (e) { setProblem(e.message) }
  }

  const current = data?.items.find((m) => m.id === open)
  useEffect(() => { // opening a new message marks it as read, once
    if (current?.status === 'new' && !marked.current.has(current.id)) {
      marked.current.add(current.id)
      mark(current, 'read')
    }
  })

  return (
    <>
      <Heading title="Messages" />
      <div className="a-tabs" role="group" aria-label="Show">
        {tabs.map(([value, label]) => (
          <button key={label} type="button" aria-pressed={status === value} onClick={() => { setOpen(null); setParams(value ? { status: value } : {}) }}>{label}</button>
        ))}
      </div>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      {!data ? <Loading error={error} reload={reload} /> : !data.items.length ? (
        <p>{status ? 'Nothing here.' : 'No messages yet. They arrive when someone uses the form on your Contact page.'}</p>
      ) : (
        <ul className="a-rows">
          {data.items.map((m) => (
            <li key={m.id} className="a-message">
              <button type="button" aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)}>
                <span className={m.status === 'new' ? 'a-strong' : undefined}>{m.name}{m.status !== 'read' && <em className={`a-tag${m.status === 'done' ? ' is-soft' : ''}`}>{m.status === 'new' ? 'New' : 'Done'}</em>}</span>
                <small>{m.product ? `About ${m.product}` : m.message.slice(0, 90)}</small>
                <small>{when(m.createdAt)}</small>
              </button>
              {open === m.id && (
                <div className="a-message-body">
                  <p className="a-message-text">{m.message}</p>
                  <p><a href={mail(m)}>{m.email}</a>{m.phone && <>, <a href={`tel:${m.phone.replace(/[^+\d]/g, '')}`}>{m.phone}</a></>}</p>
                  <div className="actions">
                    <a className="button" href={`${mail(m)}?subject=${encodeURIComponent(m.product ? `Your question about ${m.product}` : 'Your message to SAZAH')}`}>Reply by email</a>
                    <button type="button" className="a-link" onClick={() => mark(m, m.status === 'done' ? 'read' : 'done')}>{m.status === 'done' ? 'Mark as not done' : 'Mark as done'}</button>
                    <DeleteButton what={`the message from ${m.name}`} onDelete={async () => { await api('DELETE', `messages/${m.id}`); setOpen(null); reload() }} />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {data?.total > 30 && (
        <div className="actions">
          <button type="button" className="a-link" disabled={page === 1} onClick={() => setParams({ status, page: page - 1 })}>Newer</button>
          <span>Page {page} of {Math.ceil(data.total / 30)}</span>
          <button type="button" className="a-link" disabled={page * 30 >= data.total} onClick={() => setParams({ status, page: page + 1 })}>Older</button>
        </div>
      )}
    </>
  )
}
