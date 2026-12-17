import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import RichText from '../components/RichText.jsx'
import { api } from './api.js'
import { Check, DeleteButton, Field, Heading, Loading, Mover, SaveBar, moved, useForm, useLoad } from './parts.jsx'

export function PageList() {
  const { data, error, reload, setData } = useLoad('pages')
  const [problem, setProblem] = useState('')
  const heading = <Heading title="Support pages"><Link className="button" to="/admin/pages/new">Add a page</Link></Heading>
  if (!data) return <>{heading}<Loading error={error} reload={reload} /></>

  async function move(from, to) {
    const next = moved(data, from, to)
    setData(next)
    setProblem('')
    try { await api('POST', 'pages/order', { ids: next.map((p) => p.id) }) } catch (e) { setProblem(e.message); reload() }
  }

  return (
    <>
      {heading}
      <p className="a-intro">Published pages appear in the website footer and on the Support page. Drafts stay private.</p>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      <ul className="a-rows">
        {data.map((p, i) => {
          const notes = p.body.match(/\[[^\]]*\]/g)?.length ?? 0
          return (
            <li key={p.id}>
              <div className="a-row">
                <div>
                  <Link className="a-strong" to={`/admin/pages/${p.id}`}>{p.title}</Link>
                  {notes > 0 && <small>{notes} {notes === 1 ? 'note' : 'notes'} for you to fill in</small>}
                </div>
                <em className={`a-tag${p.published ? ' is-live' : ' is-soft'}`}>{p.published ? 'Published' : 'Draft'}</em>
                <Mover name={p.title} index={i} count={data.length} onMove={move} />
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export function PageEditor() {
  const { id } = useParams()
  const { data, error, reload } = useLoad('pages')
  if (!data) return <><Heading title="Support page" /><Loading error={error} reload={reload} /></>
  const page = data.find((p) => String(p.id) === id)
  if (id !== 'new' && !page) return <><Heading title="Page not found" /><p><Link to="/admin/pages">Back to support pages</Link></p></>
  return <Editor key={id} page={page} />
}

function Editor({ page }) {
  const navigate = useNavigate()
  const form = useForm(() => page ?? { title: '', meta: '', body: '', published: false })
  const { values: v, set } = form
  const bind = (name) => ({ path: name, form, value: v[name], onChange: (e) => set({ [name]: e.target.value }) })

  async function submit(event) {
    event.preventDefault()
    const done = await form.save((values) => (page ? api('PUT', `pages/${page.id}`, values) : api('POST', 'pages', values)))
    if (done && !page) navigate('/admin/pages')
  }

  async function remove() {
    await api('DELETE', `pages/${page.id}`)
    form.release()
    navigate('/admin/pages')
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading title={page ? page.title : 'New support page'}>
        {page?.published && <a className="a-link" href={`/support/${page.slug}`} target="_blank" rel="noreferrer">View on website</a>}
      </Heading>
      <div className="a-editor is-even">
        <div className="a-stack">
          <Field label="Title" maxLength={120} {...bind('title')} />
          <Field label="Description in search results" as="textarea" rows={2} maxLength={200} count={155} {...bind('meta')} />
          <Field label="Page text" as="textarea" rows={20} maxLength={40000} {...bind('body')}
            hint="Start a line with ## for a heading, or - for a list. Replace every [square bracket] note with your own answer before publishing." />
          <Check label="Published" hint="Visitors can see it." checked={v.published} onChange={(e) => set({ published: e.target.checked })} />
        </div>
        <section className="a-preview" aria-label="Preview">
          <p className="a-hint">Preview</p>
          <h2 className="a-preview-title">{v.title}</h2>
          <RichText text={v.body} />
        </section>
      </div>
      <SaveBar form={form} label={page ? 'Save page' : 'Add page'}>
        <Link className="a-link" to="/admin/pages">Back to support pages</Link>
        {page && <DeleteButton what={page.title} onDelete={remove} />}
      </SaveBar>
    </form>
  )
}
