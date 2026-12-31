import { useState } from 'react'
import { api } from './api.js'
import { Plus } from 'lucide-react'
import { DeleteButton, Field, Loading, Mover, SaveBar, moved, useForm, useLoad } from './parts.jsx'

/** Categories and their types, shown as a tab of Product management. */
export default function Categories() {
  const { data, error, reload, setData } = useLoad('categories')
  const [open, setOpen] = useState(null)
  const [problem, setProblem] = useState('')
  if (!data) return <Loading error={error} reload={reload} />

  async function move(from, to) {
    const next = moved(data, from, to)
    setData(next)
    setProblem('')
    try { await api('POST', 'categories/order', { ids: next.map((c) => c.id) }) } catch (e) { setProblem(e.message); reload() }
  }
  const done = (next) => { setData(next); setOpen(null) }

  return (
    <>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      <section className="a-card">
        <header>
          <div><h2>Categories ({data.length})</h2><p>This is their order on the Products page and in the 3D film. Products keep the order set under Products.</p></div>
          {open === null && <button type="button" className="button is-small" onClick={() => setOpen('new')}><Plus size={16} aria-hidden="true" />Add category</button>}
        </header>
        {open === 'new' && <Editor onSaved={done} onCancel={() => setOpen(null)} />}
        <ul className="a-rows">
        {data.map((c, i) => (
          <li key={c.id}>
            {open === c.id ? <Editor category={c} onSaved={done} onCancel={() => setOpen(null)} onDeleted={() => { setOpen(null); reload() }} /> : (
              <div className="a-row">
                <div><span className="a-strong">{c.name}</span><small>{c.types.join(', ')}</small></div>
                <button type="button" className="button is-outline is-small" aria-label={`Edit ${c.name}`} disabled={open !== null} onClick={() => setOpen(c.id)}>Edit</button>
                <Mover name={c.name} index={i} count={data.length} onMove={move} />
              </div>
            )}
          </li>
        ))}
        </ul>
      </section>
    </>
  )
}

function Editor({ category, onSaved, onCancel, onDeleted }) {
  const form = useForm(() => ({
    name: category?.name ?? '',
    text: category?.text ?? '',
    types: category ? category.types.map((t) => ({ name: t, was: t })) : [{ name: '', was: '' }],
  }))
  const { values: v, set } = form

  async function submit(event) {
    event.preventDefault()
    let next
    const ok = await form.save(async (values) => { next = await (category ? api('PUT', `categories/${category.id}`, values) : api('POST', 'categories', values)) })
    if (ok) onSaved(next)
  }

  return (
    <form className="a-panel is-inline" onSubmit={submit} noValidate>
      <Field label="Name" path="name" form={form} maxLength={80} value={v.name} onChange={(e) => set({ name: e.target.value })} />
      <Field label="Introduction" path="text" form={form} as="textarea" rows={2} maxLength={300} value={v.text} onChange={(e) => set({ text: e.target.value })} />
      <fieldset className="a-fieldset">
        <legend>Types</legend>
        <p className="a-hint">Renaming a type also updates its products.</p>
        {v.types.map((t, i) => (
          <div className="a-detail is-single" key={i}>
            <Field label={`Type ${i + 1}`} path="types" form={form} maxLength={80} value={t.name} onChange={(e) => set({ types: v.types.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)) })} />
            <Mover name={t.name || `type ${i + 1}`} index={i} count={v.types.length} onMove={(from, to) => set({ types: moved(v.types, from, to) })} />
            <button type="button" className="a-link" aria-label={`Remove ${t.name || `type ${i + 1}`}`} disabled={v.types.length === 1} onClick={() => set({ types: v.types.filter((_, n) => n !== i) })}>Remove</button>
          </div>
        ))}
        <button type="button" className="a-link" onClick={() => set({ types: [...v.types, { name: '', was: '' }] })}>Add a type</button>
      </fieldset>
      <SaveBar form={form} label={category ? 'Save category' : 'Add category'}>
        <button type="button" className="a-link" onClick={onCancel}>Cancel</button>
        {category && <DeleteButton what={category.name} onDelete={async () => { await api('DELETE', `categories/${category.id}`); onDeleted() }} />}
      </SaveBar>
    </form>
  )
}
