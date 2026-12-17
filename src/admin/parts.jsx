import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useBlocker } from 'react-router'
import { api } from './api.js'

/** Loads `path` when the screen opens. */
export function useLoad(path) {
  const [state, setState] = useState({ path: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    api('GET', path).then(
      (data) => active && setState({ path, data, error: null }),
      (error) => active && setState({ path, data: null, error }),
    )
    return () => { active = false }
  }, [path, attempt])
  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), [])
  return { data: state.path === path ? state.data : null, error: state.error, reload, setData }
}

export function Loading({ error, reload }) {
  if (!error) return <p role="status">Loading…</p>
  return (
    <div className="a-alert" role="alert">
      <p>{error.message}</p>
      <button type="button" className="a-link" onClick={reload}>Try again</button>
    </div>
  )
}

/** Form values with saving, errors, and a warning before unsaved work is lost. */
export function useForm(initial) {
  const [saved, setSaved] = useState(initial)
  const [values, setValues] = useState(initial)
  const [state, setState] = useState({ status: 'idle' })
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)
  const [token] = useState(() => ({}))
  useEffect(() => {
    if (dirty) unsaved.add(token)
    else unsaved.delete(token)
    return () => unsaved.delete(token)
  }, [dirty, token])

  const set = (changes) => {
    setValues((v) => ({ ...v, ...(typeof changes === 'function' ? changes(v) : changes) }))
    setState((s) => (s.status === 'saving' ? s : { status: 'idle' }))
  }
  /** Runs `work`, which may return the values as saved. Resolves true when saved. */
  const save = async (work) => {
    setState({ status: 'saving' })
    const sent = values
    try {
      const next = (await work(sent)) ?? sent
      setSaved(next)
      setValues((v) => (v === sent ? next : v)) // keep anything typed while the save was on its way
      unsaved.delete(token)
      setState({ status: 'saved' })
      return true
    } catch (error) {
      setState({ status: 'error', message: error.message, field: error.field })
      return false
    }
  }
  /** Lets the screen close without the unsaved-changes question, for example after deleting. */
  const release = () => unsaved.delete(token)
  return { values, set, save, release, dirty, state }
}

// Forms with changes not saved yet. A router allows one blocker, so one guard serves them all.
const unsaved = new Set()

/** Asks before leaving a screen with unsaved changes. Rendered once, by the admin shell. */
export function LeaveGuard() {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved.size > 0 && currentLocation.pathname !== nextLocation.pathname)
  const dialog = useRef(null)
  useEffect(() => {
    if (blocker.state === 'blocked') dialog.current?.showModal()
    else dialog.current?.close()
  }, [blocker.state])
  useEffect(() => {
    const warn = (event) => { if (unsaved.size) event.preventDefault() }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [])
  return (
    <dialog className="a-dialog" ref={dialog} aria-label="Unsaved changes" onCancel={() => blocker.reset?.()}>
      <h2>Leave without saving?</h2>
      <p>Your latest changes on this screen will be lost.</p>
      <div className="actions">
        <button type="button" className="button" onClick={() => blocker.reset?.()}>Keep editing</button>
        <button type="button" className="button is-outline" onClick={() => { unsaved.clear(); blocker.proceed?.() }}>Leave</button>
      </div>
    </dialog>
  )
}

/** Save button and what happened. */
export function SaveBar({ form, label = 'Save', children }) {
  const { state, dirty } = form
  const bar = useRef(null)
  useEffect(() => {
    if (state.status === 'error') bar.current?.closest('form')?.querySelector('[aria-invalid]')?.focus()
  }, [state])
  return (
    <div className="a-savebar" ref={bar}>
      <button className="button" type="submit" disabled={state.status === 'saving'}>{state.status === 'saving' ? 'Saving…' : label}</button>
      {children}
      <p role="status">{state.status === 'saved' && !dirty ? 'Saved' : dirty && state.status === 'idle' ? 'Not saved yet' : ''}</p>
      {state.status === 'error' && <p className="a-alert" role="alert">{state.message}</p>}
    </div>
  )
}

/** A labelled input. `as="textarea"` for long text; `path` is the name the server uses for errors. */
export function Field({ label, hint, path, form, as: Tag = 'input', count, ...rest }) {
  const id = useId()
  const wrong = form && path && form.state.field === path
  return (
    <div className="a-field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={wrong || undefined} aria-describedby={hint || count ? `${id}-hint` : undefined} {...rest} />
      {(hint || count) && (
        <p className="a-hint" id={`${id}-hint`}>{hint}{count && `${rest.value.length} characters. Search results show about ${count}.`}</p>
      )}
    </div>
  )
}

export function Check({ label, hint, ...rest }) {
  return (
    <label className="a-check">
      <input type="checkbox" {...rest} />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  )
}

/** Asks once more, in place, before deleting. */
export function DeleteButton({ what, onDelete }) {
  const [state, setState] = useState({ step: 'idle' })
  const run = async () => {
    setState({ step: 'working' })
    try { await onDelete() } catch (error) { setState({ step: 'idle', error: error.message }) }
  }
  if (state.step === 'idle') {
    return (
      <span className="a-delete">
        <button type="button" className="a-link" onClick={() => setState({ step: 'ask' })} aria-label={`Delete ${what}`}>Delete</button>
        {state.error && <span role="alert">{state.error}</span>}
      </span>
    )
  }
  return (
    <span className="a-delete" role="group" aria-label={`Delete ${what}?`}>
      <span>Delete for good?</span>
      <button type="button" className="a-link" autoFocus disabled={state.step === 'working'} onClick={run}>Yes, delete</button>
      <button type="button" className="a-link" onClick={() => setState({ step: 'idle' })}>Keep</button>
    </span>
  )
}

/** Up and down buttons for one row of a list. */
export function Mover({ name, index, count, onMove }) {
  return (
    <span className="a-mover">
      <button type="button" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${name} up`}><Chevron d="M6 15l6-6 6 6" /></button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${name} down`}><Chevron d="M6 9l6 6 6-6" /></button>
    </span>
  )
}

function Chevron({ d }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
}

export function moved(list, from, to) {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export function Heading({ title, children }) {
  return (
    <header className="a-heading">
      <title>{`${title} | SAZAH admin`}</title>
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
