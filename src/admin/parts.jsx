import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { useBlocker } from 'react-router'
import { ArrowDown, ArrowUp, ChevronRight, ImagePlus, Images, Trash2, Upload } from 'lucide-react'
import { merged } from '../content/settings.js'
import { api, uploadPhoto } from './api.js'
import { PhotoPicker } from './Media.jsx'

/* ---------- Saved content, loaded once and shared by every screen ---------- */

const Content = createContext(null)
export const useContent = () => useContext(Content)

export function ContentProvider({ children }) {
  const { data, error, reload, setData } = useLoad('content')
  if (!data) return <Loading error={error} reload={reload} />
  const read = (name) => merged(data.original[name], data.saved[name])
  const update = (name, value) => setData((now) => ({ ...now, saved: { ...now.saved, [name]: value } }))
  return <Content.Provider value={{ ...data, read, update }}>{children}</Content.Provider>
}

const at = (tree, path) => path.split('.').reduce((value, key) => value?.[key], tree)

/** A copy of `tree` with the value at `path` replaced. */
function putAt(tree, [key, ...rest], value) {
  const copy = Array.isArray(tree) ? [...tree] : { ...tree }
  copy[key] = rest.length ? putAt(tree?.[key], rest, value) : value
  return copy
}

/** One form over several saved sections. Its values look like { header: {…}, footer: {…} }; saving sends only what changed. */
export function useSections(...names) {
  const { read, update } = useContent()
  const form = useForm(() => Object.fromEntries(names.map((n) => [n, read(n)])))
  return {
    ...form,
    get: (path) => at(form.values, path),
    put: (path, value) => form.set((now) => putAt(now, path.split('.'), typeof value === 'function' ? value(at(now, path)) : value)),
    submit: (event) => {
      event?.preventDefault()
      return form.save(async (values) => {
        const next = { ...values }
        for (const name of names) {
          if (JSON.stringify(values[name]) === JSON.stringify(read(name))) continue
          next[name] = await api('PUT', `content/${name}`, { value: values[name] })
          update(name, next[name])
        }
        return next
      })
    },
  }
}

/* ---------- Loading, forms and leaving safely ---------- */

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
  const setData = useCallback((next) => setState((s) => ({ ...s, data: typeof next === 'function' ? next(s.data) : next })), [])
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
export function SaveBar({ form, label = 'Save changes', saved = 'Saved. The website is up to date.', children }) {
  const { state, dirty } = form
  const bar = useRef(null)
  useEffect(() => {
    if (state.status !== 'error') return undefined
    // A tab or group holding the field may still be opening.
    const wait = setTimeout(() => bar.current?.closest('form')?.querySelector('[aria-invalid]')?.focus(), 80)
    return () => clearTimeout(wait)
  }, [state])
  return (
    <div className={`a-savebar${dirty ? ' is-dirty' : ''}`} ref={bar}>
      {state.status === 'error' && <p className="a-alert" role="alert">{state.message}</p>}
      <button className="button" type="submit" disabled={state.status === 'saving'}>{state.status === 'saving' ? 'Saving…' : label}</button>
      {children}
      <p role="status">{state.status === 'saved' && !dirty ? saved : dirty && state.status !== 'saving' ? 'Not saved yet' : ''}</p>
    </div>
  )
}

/** A labelled input. `as="textarea"` for long text; `path` is the name the server uses for errors. */
export function Field({ label, hint, path, form, as: Tag = 'input', count, children, ...rest }) {
  const id = useId()
  const wrong = form && path && form.state.field === path
  return (
    <div className="a-field">
      <label htmlFor={id}>{label}{count && <small className={rest.value.length > count ? 'is-over' : undefined}>{rest.value.length} of about {count}</small>}</label>
      <Tag id={id} aria-invalid={wrong || undefined} aria-describedby={hint ? `${id}-hint` : undefined} {...rest}>{children}</Tag>
      {hint && <p className="a-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}

/** A Field tied to one saved value, such as "seo.business.name". */
export const In = ({ form, path, ...rest }) => (
  <Field form={form} path={path} value={form.get(path) ?? ''} onChange={(e) => form.put(path, e.target.value)} {...rest} />
)

export function Select({ options, ...rest }) {
  return <Field as="select" {...rest}>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</Field>
}

export function Check({ label, hint, ...rest }) {
  return (
    <label className="a-check">
      <input type="checkbox" {...rest} />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  )
}

/** A link box that suggests this website's own pages. `pages` is a list of [address, name]. */
export function LinkField({ pages = [], ...rest }) {
  const id = useId()
  return (
    <>
      <Field list={`${id}-pages`} placeholder="/contact or https://" autoComplete="off" {...rest} />
      <datalist id={`${id}-pages`}>{pages.map(([to, name]) => <option key={to} value={to}>{name}</option>)}</datalist>
    </>
  )
}
export const LinkIn = ({ form, path, ...rest }) => (
  <LinkField form={form} path={path} value={form.get(path) ?? ''} onChange={(e) => form.put(path, e.target.value)} {...rest} />
)

/** The website's fixed pages, for link suggestions. */
export const SITE_PAGES = [['/', 'Home'], ['/products', 'Products'], ['/about', 'About'], ['/contact', 'Contact'], ['/support', 'Support']]


/**
 * A colour tied to one saved value. `blank` names the button that leaves it to the website;
 * `original` offers the starting colour again.
 */
export function ColourField({ label, hint, value, onChange, blank, original }) {
  const id = useId()
  return (
    <div className="a-field a-colour">
      <label htmlFor={id}>{label}</label>
      <div>
        <input id={id} type="color" value={value || '#3a3a3a'} className={value ? undefined : 'is-blank'} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} />
        <span>{value || 'Automatic'}</span>
        {blank && value && <button type="button" className="a-link is-quiet" onClick={() => onChange('')}>{blank}</button>}
        {original && value !== original && <button type="button" className="a-link is-quiet" onClick={() => onChange(original)} aria-label={`Put back the original: ${label}`}>Put back</button>}
      </div>
      {hint && <p className="a-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}
export const ColourIn = ({ form, path, onChange, ...rest }) => <ColourField value={form.get(path) ?? ''} onChange={onChange ?? ((value) => form.put(path, value))} {...rest} />

/** A slider in per cent, where 100 is the original. */
export function RangeIn({ form, path, label, ...rest }) {
  const value = form.get(path)
  return <Field label={<>{label} <b>{value}%</b></>} type="range" step={5} className="a-range" value={value} onChange={(e) => form.put(path, Number(e.target.value))} {...rest} />
}

/** How many places on the website show the picture at `path`: products and saved settings. */
export function usesOf(path, saved, products) {
  const inProducts = (products ?? []).filter((p) => p.image === path).length
  const inContent = Object.values(saved ?? {}).reduce((sum, value) => sum + (JSON.stringify(value ?? '').split(`"${path}"`).length - 1), 0)
  return inProducts + inContent
}

export function Stars({ count, size = 16 }) {
  return (
    <span className="a-stars" role="img" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <svg key={n} className={n > count ? 'is-off' : undefined} width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L10 14.8 4.6 17.7l1.2-5.9L1.4 7.7l6-.7z" /></svg>)}
    </span>
  )
}

export function Toggle({ label, hint, checked, onChange, disabled, small }) {
  const id = useId()
  return (
    <div className={`a-toggle${small ? ' is-small' : ''}`}>
      <span><label htmlFor={id}>{label}</label>{hint && <small>{hint}</small>}</span>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </div>
  )
}
export const Switch = ({ form, path, onChange, ...rest }) => <Toggle checked={Boolean(form.get(path))} onChange={onChange ?? ((on) => form.put(path, on))} {...rest} />

/** A picture from Media. `fallback` shows what the website uses while this is blank. */
export function PhotoField({ label, hint, value, onChange, fallback, blank = 'Use the original', uploadsOnly }) {
  const [open, setOpen] = useState(false)
  const [upload, setUpload] = useState({ busy: false })
  const choose = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setUpload({ busy: true })
    try {
      const item = await uploadPhoto(file)
      onChange(item.path, item)
      setUpload({ busy: false })
    } catch (error) { setUpload({ busy: false, error: error.message }) }
  }
  return (
    <div className="a-field">
      <p className="a-label">{label}</p>
      <div className="a-photofield">
        {value || fallback ? <img src={value || fallback} alt="" width="88" height="88" /> : <span><ImagePlus size={22} aria-hidden="true" /></span>}
        <div>
          <label className="button is-outline is-small a-file">
            <Upload size={16} aria-hidden="true" />{upload.busy ? 'Uploading…' : 'Upload'}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={upload.busy} aria-label={`Upload a picture: ${label}`} />
          </label>
          <button type="button" className="button is-outline is-small" onClick={() => setOpen(true)} aria-label={`Choose from the library: ${label}`}><Images size={16} aria-hidden="true" />Library</button>
          {value && <button type="button" className="a-link is-quiet" onClick={() => onChange('')}>{blank}</button>}
          {upload.error && <p className="a-hint is-warn" role="alert">{upload.error}</p>}
          {hint && <p className="a-hint">{hint}</p>}
        </div>
      </div>
      {open && <PhotoPicker uploadsOnly={uploadsOnly} onClose={() => setOpen(false)} onPick={(item) => { onChange(item.path, item); setOpen(false) }} />}
    </div>
  )
}
export const PhotoIn = ({ form, path, ...rest }) => <PhotoField value={form.get(path) ?? ''} onChange={(value) => form.put(path, value)} {...rest} />

/* ---------- Layout ---------- */

export function Heading({ eyebrow, title, text, children }) {
  return (
    <header className="a-heading">
      <title>{`${title} | SAZAH admin`}</title>
      <div>
        {eyebrow && <p className="a-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {children && <div className="a-actions">{children}</div>}
    </header>
  )
}

export function Card({ title, text, action, flush, className = '', children }) {
  return (
    <section className={`a-card ${className}`}>
      {title && <header><div><h2>{title}</h2>{text && <p>{text}</p>}</div>{action}</header>}
      <div className={flush ? 'a-flush' : 'a-card-body'}>{children}</div>
    </section>
  )
}

/** Tabs within a screen. `at` lists the saved values a tab holds, so a refused one brings its tab to the front. */
export function Tabs({ label, tabs, value, onChange, form, bar }) {
  const field = form?.state.status === 'error' ? form.state.field : null
  useEffect(() => {
    const holder = field && tabs.find((t) => t.at?.some((start) => field.startsWith(start)))
    if (holder && holder.id !== value) onChange(holder.id)
  }, [field]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`a-tabs${bar ? ' is-bar' : ''}`} role="group" aria-label={label}>
      {tabs.map(({ id, name, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{Icon && <Icon size={18} aria-hidden="true" />}{name}</button>
      ))}
    </div>
  )
}

/** A group that folds away, and opens itself if the server refuses something inside it. */
export function Group({ title, note, path, form, start = false, children }) {
  const [open, setOpen] = useState(start)
  const field = form?.state.status === 'error' ? form.state.field : null
  useEffect(() => { if (path && field?.startsWith(`${path}.`)) setOpen(true) }, [field, path])
  return (
    <details className="a-fold" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><ChevronRight size={18} aria-hidden="true" /><span>{title}</span>{note}</summary>
      <div className="a-card-body">{children}</div>
    </details>
  )
}

export const Empty = ({ icon: Icon, title, children }) => (
  <div className="a-empty">{Icon && <Icon size={28} aria-hidden="true" />}<p className="a-strong">{title}</p>{children && <div>{children}</div>}</div>
)

/** A box over the page. Closes with Escape, its button or a click outside. */
export function Dialog({ title, onClose, wide, side, children }) {
  const box = useRef(null)
  useEffect(() => { if (!box.current.open) box.current.showModal() }, [])
  return (
    <dialog className={`a-dialog${wide ? ' is-wide' : ''}${side ? ' is-side' : ''}`} ref={box} aria-label={title} onClose={onClose} onClick={(e) => e.target === box.current && box.current.close()}>
      <div className="a-dialog-body">
        <header><h2>{title}</h2><button type="button" className="a-link" onClick={() => box.current.close()}>Close</button></header>
        {children}
      </div>
    </dialog>
  )
}

/** Asks once more, in place, before deleting. */
export function DeleteButton({ what, label = 'Delete', onDelete }) {
  const [state, setState] = useState({ step: 'idle' })
  const run = async () => {
    setState({ step: 'working' })
    try { await onDelete(); setState({ step: 'idle' }) } catch (error) { setState({ step: 'idle', error: error.message }) }
  }
  if (state.step === 'idle') {
    return (
      <span className="a-delete">
        <button type="button" className="a-link is-danger" onClick={() => setState({ step: 'ask' })} aria-label={`${label} ${what}`}><Trash2 size={17} aria-hidden="true" />{label}</button>
        {state.error && <span role="alert">{state.error}</span>}
      </span>
    )
  }
  return (
    <span className="a-delete" role="group" aria-label={`Delete ${what}?`}>
      <span>Delete for good?</span>
      <button type="button" className="a-link is-danger" autoFocus disabled={state.step === 'working'} onClick={run}>Yes, delete</button>
      <button type="button" className="a-link" onClick={() => setState({ step: 'idle' })}>Keep</button>
    </span>
  )
}

/** Up and down buttons for one row of a list. */
export function Mover({ name, index, count, onMove }) {
  return (
    <span className="a-mover">
      <button type="button" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${name} up`}><ArrowUp size={18} /></button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${name} down`}><ArrowDown size={18} /></button>
    </span>
  )
}

export function moved(list, from, to) {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const day = (iso) => new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Copy({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false)
  const run = () => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1600) }, () => {})
  return <button type="button" className="button is-small" onClick={run}><span role="status">{done ? 'Copied' : label}</span></button>
}
