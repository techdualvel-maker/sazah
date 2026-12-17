import { NavLink, Navigate, useParams } from 'react-router'
import { api } from './api.js'
import { Field, Heading, Loading, SaveBar, useForm, useLoad } from './parts.jsx'

const sections = { home: ['Home', '/'], about: ['About', '/about'], products: ['Products page', '/products'], contact: ['Contact details', '/contact'] }
// Part of the design, so not offered for editing. The server keeps them fixed too.
const fixed = ['to', 'icon', 'tone', 'slug']
const labels = {
  pageTitle: 'Title in search results', meta: 'Description in search results', title: 'Heading', text: 'Text', lead: 'Opening text', label: 'Label',
  hero: 'Top of the page', intro: 'Introduction', categories: 'Categories', highlights: 'Highlights', featured: 'Featured pieces', cta: 'Find your style',
  closing: 'Last section', story: 'Our story', mark: 'The meaning of the mark', philosophy: 'Philosophy', values: 'Values',
  primary: 'Main button', secondary: 'Second button', button: 'Button', link: 'Link', name: 'Name', tones: 'Silk swatches',
  email: 'Email', phone: 'Phone', address: 'Address', social: 'Social links',
}

/** A copy of `tree` with the value at `path` replaced. */
function put(tree, [key, ...rest], value) {
  const copy = Array.isArray(tree) ? [...tree] : { ...tree }
  copy[key] = rest.length ? put(tree[key], rest, value) : value
  return copy
}

export default function Content() {
  const { section } = useParams()
  const { data, error, reload } = useLoad('content')
  if (!sections[section]) return <Navigate to="/admin/content/home" replace />
  const [name, href] = sections[section]
  return (
    <>
      <Heading title="Site content"><a className="a-link" href={href} target="_blank" rel="noreferrer">View this page</a></Heading>
      <nav className="a-tabs" aria-label="Pages">{Object.entries(sections).map(([key, [label]]) => <NavLink key={key} to={`/admin/content/${key}`}>{label}</NavLink>)}</nav>
      {data ? <Editor key={section} section={section} name={name} original={data.original[section]} saved={data.saved[section]} onSaved={reload} /> : <Loading error={error} reload={reload} />}
    </>
  )
}

function Editor({ section, name, original, saved, onSaved }) {
  const form = useForm(() => saved ?? original)
  const submit = async (event) => {
    event.preventDefault()
    if (await form.save((value) => api('PUT', `content/${section}`, { value }))) onSaved()
  }
  const changed = JSON.stringify(form.values) !== JSON.stringify(original)
  return (
    <form className="a-content" onSubmit={submit} noValidate>
      {section === 'contact' && <p>Anything left blank is simply not shown on the website.</p>}
      <Tree shape={original} values={form.values} path={[]} section={section} form={form} />
      <SaveBar form={form} label="Save changes">
        {changed && section !== 'contact' && <button type="button" className="a-link" onClick={() => form.set(original)}>Put back the original {name} wording</button>}
      </SaveBar>
    </form>
  )
}

/** Draws one input for every piece of wording the page has, grouped the way the page is. */
function Tree({ shape, values, path, section, form }) {
  return Object.entries(shape).map(([key, inner]) => {
    const here = [...path, key]
    const id = [section, ...here].join('.')
    const social = section === 'contact' && path[0] === 'social'
    if (fixed.includes(key) || (social && key === 'label')) return null

    if (typeof inner === 'string') {
      const long = inner.length > 60 || ['text', 'address', 'meta'].includes(key)
      const size = long ? { as: 'textarea', rows: inner.length > 180 ? 5 : 3 } : { type: key === 'url' ? 'url' : key === 'email' ? 'email' : 'text' }
      return (
        <Field key={id} label={social ? `${shape.label} link` : labels[key] ?? key} path={id} form={form} {...size}
          placeholder={key === 'url' ? 'https://' : undefined} maxLength={key === 'address' ? 300 : 600}
          count={key === 'pageTitle' ? 60 : key === 'meta' ? 155 : undefined}
          value={values[key] ?? ''} onChange={(e) => form.set((now) => put(now, here, e.target.value))} />
      )
    }

    const children = <Tree shape={inner} values={values[key]} path={here} section={section} form={form} />
    if (/^\d+$/.test(key)) return <div className="a-item" key={id}>{children}</div>
    if (key === 'items') return <div className="a-items" key={id}>{children}</div>
    return <fieldset className={`a-fieldset${path.length ? ' is-inner' : ''}`} key={id}><legend>{labels[key] ?? key}</legend>{children}</fieldset>
  })
}
