import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, uploadPhoto } from './api.js'
import { Check, DeleteButton, Field, Heading, Loading, Mover, SaveBar, moved, useForm, useLoad } from './parts.jsx'

const TONES = [['ivory', 'Warm Ivory'], ['gold', 'Champagne Gold'], ['midnight', 'Midnight Blue'], ['rose', 'Muted Rose'], ['burgundy', 'Soft Burgundy Red'], ['charcoal', 'Soft Charcoal']]
const thumb = (p) => p.image || `/silk/swatch-${p.tone}.webp`

/** Products and categories together; both screens need the two. */
function useCatalogue() {
  const products = useLoad('products')
  const categories = useLoad('categories')
  return {
    products: products.data,
    categories: categories.data,
    ready: products.data && categories.data,
    error: products.error ?? categories.error,
    reload: () => { products.reload(); categories.reload() },
    setProducts: products.setData,
  }
}

export function ProductList() {
  const { products, categories, ready, error, reload, setProducts } = useCatalogue()
  const [problem, setProblem] = useState('')
  const [search, setSearch] = useState('')
  const heading = <Heading title="Products"><Link className="button" to="/admin/products/new">Add a product</Link></Heading>
  if (!ready) return <>{heading}<Loading error={error} reload={reload} /></>

  const wanted = search.trim().toLowerCase()
  const matches = (p) => `${p.name} ${p.type}`.toLowerCase().includes(wanted)

  async function move(categoryId, from, to) {
    const next = categories.flatMap((c) => {
      const group = products.filter((p) => p.categoryId === c.id)
      return c.id === categoryId ? moved(group, from, to) : group
    })
    setProducts(next)
    setProblem('')
    try { await api('POST', 'products/order', { ids: next.map((p) => p.id) }) } catch (e) { setProblem(e.message); reload() }
  }

  return (
    <>
      {heading}
      <p className="a-intro">The website shows products in this order. The first three marked “On home page” also appear on the home page.</p>
      <Field label="Find a product" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      {wanted && !products.some(matches) && <p className="a-group">No product matches “{search}”.</p>}
      {categories.map((c) => {
        const group = products.filter((p) => p.categoryId === c.id)
        const shown = group.filter(matches)
        if (wanted && !shown.length) return null
        return (
          <section key={c.id} className="a-group">
            <h2>{c.name}</h2>
            {shown.length ? (
              <ul className="a-products">
                {shown.map((p, i) => (
                  <li key={p.id}>
                    <img src={thumb(p)} alt="" width="64" height="80" loading="lazy" />
                    <div>
                      <Link to={`/admin/products/${p.id}`}>{p.name}</Link>
                      <small>{p.image ? p.type : `${p.type}. Needs a photo.`}</small>
                    </div>
                    <span className="a-tags">
                      {p.featured && <em className="a-tag is-soft">On home page</em>}
                      <em className={`a-tag${p.published ? ' is-live' : ' is-soft'}`}>{p.published ? 'Published' : 'Draft'}</em>
                    </span>
                    {!wanted && <Mover name={p.name} index={i} count={group.length} onMove={(from, to) => move(c.id, from, to)} />}
                  </li>
                ))}
              </ul>
            ) : <p>No products here yet.</p>}
          </section>
        )
      })}
    </>
  )
}

export function ProductEditor() {
  const { id } = useParams()
  const { products, categories, ready, error, reload } = useCatalogue()
  if (!ready) return <><Heading title="Product" /><Loading error={error} reload={reload} /></>
  const product = products.find((p) => String(p.id) === id)
  if (id !== 'new' && !product) return <><Heading title="Product not found" /><p><Link to="/admin/products">Back to products</Link></p></>
  return <Editor key={id} product={product} categories={categories} />
}

function Editor({ product, categories }) {
  const navigate = useNavigate()
  const form = useForm(() => product ?? {
    name: '', categoryId: categories[0].id, type: categories[0].types[0], summary: '', description: '', details: [],
    image: '', imageAlt: '', tone: 'rose', featured: false, published: false,
  })
  const [photo, setPhoto] = useState({ busy: false })
  const { values: v, set } = form
  const category = categories.find((c) => c.id === v.categoryId)
  const bind = (name) => ({ path: name, form, value: v[name], onChange: (e) => set({ [name]: e.target.value }) })
  const detail = (i, changes) => set((now) => ({ details: now.details.map((d, n) => (n === i ? { ...d, ...changes } : d)) }))

  async function choose(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setPhoto({ busy: true })
    try {
      const { path } = await uploadPhoto(file)
      set({ image: path })
      setPhoto({ busy: false })
    } catch (error) { setPhoto({ busy: false, error: error.message }) }
  }

  async function submit(event) {
    event.preventDefault()
    const done = await form.save((values) => (product ? api('PUT', `products/${product.id}`, values) : api('POST', 'products', values)))
    if (done && !product) navigate('/admin/products')
  }

  async function remove() {
    await api('DELETE', `products/${product.id}`)
    form.release()
    navigate('/admin/products')
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading title={product ? product.name : 'New product'}>
        {product?.published && <a className="a-link" href={`/products?piece=${product.slug}`} target="_blank" rel="noreferrer">View on website</a>}
      </Heading>
      <div className="a-editor">
        <div className="a-stack">
          <Field label="Name" maxLength={120} {...bind('name')} />
          <div className="a-pair">
            <div className="a-field">
              <label htmlFor="p-category">Category</label>
              <select id="p-category" value={v.categoryId} onChange={(e) => {
                const next = categories.find((c) => c.id === Number(e.target.value))
                set({ categoryId: next.id, type: next.types[0] })
              }}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </div>
            <div className="a-field">
              <label htmlFor="p-type">Type</label>
              <select id="p-type" value={v.type} onChange={(e) => set({ type: e.target.value })}>{category.types.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
          </div>
          <Field label="Short line" hint="One sentence shown under the name." maxLength={200} {...bind('summary')} />
          <Field label="Description" as="textarea" rows={6} maxLength={4000} hint="Shown when a visitor opens the product. Optional." {...bind('description')} />
          <fieldset className="a-fieldset">
            <legend>Details</legend>
            <p className="a-hint">Facts such as fabric, size or price. Leave out anything you are unsure of.</p>
            {v.details.map((d, i) => (
              <div className="a-detail" key={i}>
                <Field label="Name" maxLength={40} value={d.label} onChange={(e) => detail(i, { label: e.target.value })} />
                <Field label="Value" maxLength={160} value={d.value} onChange={(e) => detail(i, { value: e.target.value })} />
                <button type="button" className="a-link" aria-label={`Remove ${d.label || 'this detail'}`} onClick={() => set({ details: v.details.filter((_, n) => n !== i) })}>Remove</button>
              </div>
            ))}
            {v.details.length < 12 && <button type="button" className="a-link" onClick={() => set({ details: [...v.details, { label: '', value: '' }] })}>Add a detail</button>}
          </fieldset>
        </div>
        <div className="a-stack">
          <div className="a-photo">
            <img src={thumb(v)} alt={v.image ? 'The current product photo' : ''} width="320" height="400" />
            <div className="actions">
              <label className="button is-outline a-file">
                {photo.busy ? 'Uploading…' : v.image ? 'Replace photo' : 'Upload photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={photo.busy} />
              </label>
              {v.image && <button type="button" className="a-link" onClick={() => set({ image: '', imageAlt: '' })}>Remove photo</button>}
            </div>
            {photo.error && <p className="a-alert" role="alert">{photo.error}</p>}
            <p className="a-hint">JPG, PNG or WebP. Portrait photos fit best (4 wide by 5 tall).</p>
          </div>
          {v.image && <Field label="Photo description" maxLength={200} hint="For people who cannot see the photo, and for search engines." {...bind('imageAlt')} />}
          <div className="a-field">
            <label htmlFor="p-tone">Background silk</label>
            <select id="p-tone" value={v.tone} onChange={(e) => set({ tone: e.target.value })}>{TONES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </div>
          <Check label="Published" hint="Visitors can see it." checked={v.published} onChange={(e) => set({ published: e.target.checked })} />
          <Check label="On home page" hint="The first three are shown." checked={v.featured} onChange={(e) => set({ featured: e.target.checked })} />
        </div>
      </div>
      <SaveBar form={form} label={product ? 'Save product' : 'Add product'}>
        <Link className="a-link" to="/admin/products">Back to products</Link>
        {product && <DeleteButton what={product.name} onDelete={remove} />}
      </SaveBar>
    </form>
  )
}
