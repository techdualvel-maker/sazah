import { useState } from 'react'
import { api } from './api.js'
import { DeleteButton, Field, Heading, Loading, Mover, SaveBar, moved, useForm, useLoad } from './parts.jsx'

export default function Categories() {
  const { data, error, reload, setData } = useLoad('categories')
  const [open, setOpen] = useState(null)
  const [problem, setProblem] = useState('')
  if (!data) return <><Heading title="Categories" /><Loading error={error} reload={reload} /></>

  async function move(from, to) {
    const next = moved(data, from, to)
    setData(next)
    setProblem('')
    try { await api('POST', 'categories/order', { ids: next.map((c) => c.id) }) } catch (e) { setProblem(e.message); reload() }
  }
  const done = (next) => { setData(next); setOpen(null) }

  return (
    <>
      <Heading title="Categories">{open === null && <button type="button" className="button" onClick={() => setOpen('new')}>Add a category</button>}</Heading>
      <p className="a-intro">Categories and their types are the filters on the Products page.</p>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      {open === 'new' && <Editor onSaved={done} onCancel={() => setOpen(null)} />}
      <ul className="a-rows">
        {data.map((c, i) => (
          <li key={c.id}>
            {open === c.id ? <Editor category={c} onSaved={done} onCancel={() => setOpen(null)} onDeleted={() => { setOpen(null); reload() }} /> : (
              <div className="a-row">
                <div><span className="a-strong">{c.name}</span><small>{c.types.join(', ')}</small></div>
                <button type="button" className="a-link" aria-label={`Edit ${c.name}`} disabled={open !== null} onClick={() => setOpen(c.id)}>Edit</button>
                <Mover name={c.name} index={i} count={data.length} onMove={move} />
              </div>
            )}
          </li>
        ))}
      </ul>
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
    <form className="a-panel" onSubmit={submit} noValidate>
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
