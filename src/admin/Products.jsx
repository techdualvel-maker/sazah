import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ExternalLink, Layers, Plus, ShoppingBag, Upload } from 'lucide-react'
import { api, uploadPhoto } from './api.js'
import { pictureOf } from './brand.jsx'
import Categories from './Categories.jsx'
import { PhotoPicker } from './Media.jsx'
import { FABRICS, MODELS, OPENS_IN, kindOf } from '../content/kinds.js'
import { Card, ColourField, DeleteButton, Field, Heading, Loading, Mover, SaveBar, Select, Tabs, Toggle, moved, useContent, useForm, useLoad } from './parts.jsx'

const NO_LOOK = { model: '', fabric: '', start: '', colours: [], wall: '', view: 'photo' }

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
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'categories' ? 'categories' : 'products'
  return (
    <>
      <Heading eyebrow="Catalogue" title="Product management" text="Your products, their photos and details, and the categories that group them on the website.">
        {tab === 'products' && <Link className="button" to="/admin/products/new"><Plus size={17} aria-hidden="true" />Add product</Link>}
      </Heading>
      <Tabs bar label="Show" value={tab} onChange={(id) => setParams(id === 'products' ? {} : { tab: id }, { replace: true })}
        tabs={[{ id: 'products', name: 'Products', icon: ShoppingBag }, { id: 'categories', name: 'Categories', icon: Layers }]} />
      {tab === 'products' ? <Catalogue /> : <Categories />}
    </>
  )
}

function Catalogue() {
  const { products, categories, ready, error, reload, setProducts } = useCatalogue()
  const [problem, setProblem] = useState('')
  const [search, setSearch] = useState('')
  if (!ready) return <Loading error={error} reload={reload} />

  const wanted = search.trim().toLowerCase()
  const matches = (p) => `${p.name} ${p.type}`.toLowerCase().includes(wanted)
  const live = products.filter((p) => p.published).length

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
    <div className="a-grid">
      <ul className="a-tiles">
        <li className="a-tile is-first"><span>Products</span><strong>{products.length}</strong><small>{live} published</small></li>
        <li className="a-tile"><span>Drafts</span><strong>{products.length - live}</strong><small>Not on the website yet</small></li>
        <li className="a-tile"><span>Need a photo</span><strong>{products.filter((p) => !p.image).length}</strong><small>Showing an illustration</small></li>
        <li className="a-tile"><span>On the home page</span><strong>{products.filter((p) => p.featured && p.published).length}</strong><small>In the 3D film, in this order</small></li>
      </ul>
      <Field label="Find a product" type="search" placeholder="Name or type" value={search} onChange={(e) => setSearch(e.target.value)} />
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      {wanted && !products.some(matches) && <p className="a-none">No product matches “{search}”.</p>}
      {categories.map((c) => {
        const group = products.filter((p) => p.categoryId === c.id)
        const shown = group.filter(matches)
        if (wanted && !shown.length) return null
        return (
          <section key={c.id} className="a-card" aria-label={c.name}>
            <header><div><h2>{c.name} ({group.length})</h2><p>{c.types.join(', ')}</p></div></header>
            {shown.length ? (
              <ul className="a-rows">
                {shown.map((p, i) => (
                  <li key={p.id} className="a-product">
                    <img src={pictureOf(p)} alt="" width="48" height="60" loading="lazy" />
                    <div><Link className="a-strong" to={`/admin/products/${p.id}`}>{p.name}</Link><small>{p.type}</small></div>
                    <span className="a-tags">
                      {!p.image && <em className="a-tag is-soft">Needs a photo</em>}
                      {p.featured && <em className="a-tag">Home page</em>}
                      <em className={`a-tag${p.published ? ' is-live' : ' is-soft'}`}>{p.published ? 'Published' : 'Draft'}</em>
                    </span>
                    {!wanted && <Mover name={p.name} index={i} count={group.length} onMove={(from, to) => move(c.id, from, to)} />}
                  </li>
                ))}
              </ul>
            ) : <p className="a-none">No products here yet.</p>}
          </section>
        )
      })}
    </div>
  )
}

export function ProductEditor() {
  const { id } = useParams()
  const { products, categories, ready, error, reload } = useCatalogue()
  if (!ready) return <><Heading eyebrow="Product management" title="Product" /><Loading error={error} reload={reload} /></>
  const product = products.find((p) => String(p.id) === id)
  if (id !== 'new' && !product) return <><Heading title="Product not found" /><p><Link to="/admin/products">Back to products</Link></p></>
  return <Editor key={id} product={product} categories={categories} />
}

/** How the product looks in 3D, the colours it is offered in and the wall behind it. */
function Look({ value, look, onChange }) {
  const lists = useContent().read('colours')
  const auto = kindOf({ ...value, look: null })
  const { model, fabric } = kindOf({ ...value, look })
  const silk = model === 'silk'
  const all = lists[silk ? 'cloths' : 'metals']
  const offered = look.colours.length ? all.filter((c) => look.colours.includes(c.id)) : all
  const nameOf = (list, id) => list.find(([key]) => key === id)?.[1]
  const usual = silk ? offered.find((c) => c.id === OPENS_IN[fabric]) ?? offered[0] : offered[0]
  const tick = (id, on) => {
    const next = all.map((c) => c.id).filter((c) => (c === id ? on : !look.colours.length || look.colours.includes(c)))
    if (!next.length) return // at least one stays
    onChange({ colours: next.length === all.length ? [] : next, ...(!next.includes(look.start) && { start: '' }) })
  }
  return (
    <Card title="3D look and colours">
      <div className="a-stack">
        <Select label="3D piece" value={look.model} onChange={(e) => onChange({ model: e.target.value, start: '', colours: [] })} options={[['', `Automatic: ${nameOf(MODELS, auto.model)}`], ...MODELS]} />
        {silk && <Select label="Fabric" value={look.fabric} onChange={(e) => onChange({ fabric: e.target.value })} options={[['', `Automatic: ${nameOf(FABRICS, auto.fabric)}`], ...FABRICS]} />}
        <fieldset className="a-fieldset a-ticks">
          <legend>{silk ? 'Colours it comes in' : 'Finishes it comes in'}</legend>
          {all.map((c) => (
            <label key={c.id}><input type="checkbox" checked={offered.includes(c)} onChange={(e) => tick(c.id, e.target.checked)} /><i className="a-dot" style={{ background: c.color }} aria-hidden="true" />{c.name}</label>
          ))}
          <p className="a-hint">Add or change colours under <Link className="a-link" to="/admin/design">Design</Link>, Product colours.</p>
        </fieldset>
        <Select label="Opens in" value={offered.some((c) => c.id === look.start) ? look.start : ''} onChange={(e) => onChange({ start: e.target.value })} options={[['', `Automatic: ${usual?.name}`], ...offered.map((c) => [c.id, c.name])]} />
        <ColourField label="Wall behind it" value={look.wall} onChange={(wall) => onChange({ wall })} blank="Choose for me" hint={silk ? 'Automatic follows the colour in view.' : undefined} />
        {value.image && <Select label="On its own page show" value={look.view} onChange={(e) => onChange({ view: e.target.value })} options={[['photo', 'The photo'], ['3d', 'The 3D piece']]} />}
      </div>
    </Card>
  )
}

function Editor({ product, categories }) {
  const navigate = useNavigate()
  const form = useForm(() => product ?? {
    name: '', categoryId: categories[0].id, type: categories[0].types[0], summary: '', description: '', details: [],
    image: '', imageAlt: '', look: null, featured: true, published: false,
  })
  const [photo, setPhoto] = useState({ busy: false })
  const [picking, setPicking] = useState(false)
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
      <Heading eyebrow="Product management" title={product ? product.name : 'New product'}>
        <Link className="button is-outline" to="/admin/products">All products</Link>
        {product?.published && <a className="button is-outline" href={`/products/${product.slug}`} target="_blank" rel="noreferrer">View on website<ExternalLink size={16} aria-hidden="true" /></a>}
      </Heading>
      <div className="a-editor">
        <div className="a-grid">
          <Card title="Product">
            <div className="a-stack">
              <Field label="Name" maxLength={120} {...bind('name')} />
              <div className="a-pair">
                <Select label="Category" path="categoryId" form={form} value={String(v.categoryId)} options={categories.map((c) => [String(c.id), c.name])}
                  onChange={(e) => { const next = categories.find((c) => c.id === Number(e.target.value)); set({ categoryId: next.id, type: next.types[0] }) }} />
                <Select label="Type" path="type" form={form} value={v.type} options={category.types.map((t) => [t, t])} onChange={(e) => set({ type: e.target.value })} />
              </div>
              <Field label="Short line" hint="One sentence shown under the name." maxLength={200} {...bind('summary')} />
              <Field label="Description" as="textarea" rows={6} maxLength={4000} hint="Shown when a visitor opens the product. Optional." {...bind('description')} />
            </div>
          </Card>
          <Card title="Details" text="Facts such as fabric, size or price. Leave out anything you are unsure of."
            action={v.details.length < 12 && <button type="button" className="button is-outline is-small" onClick={() => set({ details: [...v.details, { label: '', value: '' }] })}><Plus size={16} aria-hidden="true" />Add detail</button>}>
            {v.details.length ? (
              <div className="a-stack">
                {v.details.map((d, i) => (
                  <div className="a-detail" key={i}>
                    <Field label="Name" placeholder="Fabric" maxLength={40} value={d.label} onChange={(e) => detail(i, { label: e.target.value })} />
                    <Field label="Value" placeholder="Premium chiffon" maxLength={160} value={d.value} onChange={(e) => detail(i, { value: e.target.value })} />
                    <button type="button" className="a-link is-danger" aria-label={`Remove ${d.label || 'this detail'}`} onClick={() => set({ details: v.details.filter((_, n) => n !== i) })}>Remove</button>
                  </div>
                ))}
              </div>
            ) : <p className="a-hint">No details yet.</p>}
          </Card>
        </div>
        <div className="a-grid">
          <Card title="Photo">
            <div className="a-photo">
              <img src={pictureOf({ ...v, category: category.slug })} alt={v.image ? 'The current product photo' : ''} width="320" height="400" />
              <div className="a-actions">
                <label className="button is-outline is-small a-file"><Upload size={16} aria-hidden="true" />
                  {photo.busy ? 'Uploading…' : v.image ? 'Replace' : 'Upload'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={photo.busy} />
                </label>
                <button type="button" className="button is-outline is-small" onClick={() => setPicking(true)}>Library</button>
                {v.image && <button type="button" className="a-link is-quiet" onClick={() => set({ image: '', imageAlt: '' })}>Remove</button>}
              </div>
              {photo.error && <p className="a-alert" role="alert">{photo.error}</p>}
              <p className="a-hint">Portrait photos fit best (4 wide by 5 tall). Without one, the product shows the website’s 3D illustration.</p>
              {v.image && <Field label="Photo description" maxLength={200} hint="What the photo shows, for people who cannot see it and for Google." {...bind('imageAlt')} />}
            </div>
          </Card>
          <Look value={{ ...v, category: category.slug }} look={{ ...NO_LOOK, ...v.look }} onChange={(changes) => set((now) => ({ look: { ...NO_LOOK, ...now.look, ...changes } }))} />
          <Card title="Visibility">
            <div className="a-stack">
              <Toggle label="Published" hint="Visitors can see it." checked={v.published} onChange={(on) => set({ published: on })} />
              <Toggle label="On the home page" hint="In the 3D film. Its place follows the order under Products." checked={v.featured} onChange={(on) => set({ featured: on })} />
            </div>
          </Card>
        </div>
      </div>
      <SaveBar form={form} label={product ? 'Save product' : 'Add product'}>
        {product && <DeleteButton what={product.name} onDelete={remove} />}
      </SaveBar>
      {picking && <PhotoPicker uploadsOnly onClose={() => setPicking(false)} onPick={(item) => { set({ image: item.path, imageAlt: v.imageAlt || item.alt }); setPicking(false) }} />}
    </form>
  )
}
