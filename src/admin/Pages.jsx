import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ExternalLink, FilePlus2, FileText, Layers, Pencil, ShoppingBag, Star } from 'lucide-react'
import RichText from '../components/RichText.jsx'
import { BACKS, PARTS, placed } from '../content/settings.js'
import { api } from './api.js'
import { pictureOf } from './brand.jsx'
import { Card, DeleteButton, Field, Group, Heading, In, LinkIn, Loading, Mover, PhotoIn, SITE_PAGES, SaveBar, Select, Toggle, moved, useContent, useForm, useLoad, useSections } from './parts.jsx'

/** The website's own pages. `words` is the saved section holding the page's wording; `more` holds extra wording. */
const CORE = {
  home: { name: 'Home', path: '/', words: 'home', layout: 'home', text: 'Every section of the home page, its order and background.' },
  about: { name: 'About', path: '/about', words: 'about', layout: 'about', text: 'Your story, the meaning of the mark and your values.' },
  products: { name: 'Products', path: '/products', words: 'products', more: 'productPage', text: 'The collection page and the wording on each product.' },
  contact: { name: 'Contact', path: '/contact', words: 'contactPage', text: 'The heading and text above the contact form.' },
  support: { name: 'Support', path: '/support', words: 'supportPage', text: 'The help page that lists your support pages.' },
}

// Used only by the earlier designs, so not offered for editing.
const FIXED = ['icon', 'tone', 'slug', 'tones', 'more', 'moving', 'action']
const LABELS = {
  pageTitle: 'Title in search results', meta: 'Description in search results', title: 'Heading', text: 'Text', lead: 'Opening text', label: 'Small heading above',
  hero: 'Top of the page', intro: 'Introduction', categories: 'Category pictures', highlights: 'Highlights', featured: 'Made to complement', cta: 'Closing band: main button',
  to: 'Goes to', closing: 'Closing band', story: 'Our beginning', mark: 'The story behind the mark', philosophy: 'Philosophy', values: 'Values', top: 'Top of the page',
  items: 'Item', primary: 'Main button', secondary: 'Second button', button: 'Button', link: 'Link', name: 'Name', tones: 'Colours', image: 'Picture',
  drawn: 'Note beside a 3D piece',
}
const label = (section, key, shape) => {
  if (section === 'productPage' && key === 'button') return 'Enquiry button'
  if (key === 'label' && shape && 'to' in shape) return 'Text'
  return LABELS[key] ?? key
}
/** What a category's picture shows while it is blank. */
const FIRST = { hijabs: 'Malaysian Chiffon', jewellery: 'Adult Bracelets', accessories: 'Hijab Accessories' }
/** An empty copy of one item of a list, for "Add". */
const blankOf = (shape) => Object.fromEntries(Object.keys(shape).map((k) => [k, k === 'to' ? '/products' : k === 'icon' ? shape.icon : '']))
const PLACES = [...SITE_PAGES, ['/products?category=hijabs', 'Hijabs'], ['/products?category=jewellery', 'Jewellery'], ['/products?category=accessories', 'Accessories'], ['/about#philosophy', 'Our philosophy']]
const LONG = ['text', 'meta', 'lead', 'drawn']

/* ---------- The overview ---------- */

export function PageList() {
  const { data: pages, error, reload, setData } = useLoad('pages')
  const products = useLoad('products').data
  const categories = useLoad('categories').data
  const { read } = useContent()
  const [problem, setProblem] = useState('')
  const reviews = read('reviews').items

  async function move(from, to) {
    const next = moved(pages, from, to)
    setData(next)
    setProblem('')
    try { await api('POST', 'pages/order', { ids: next.map((p) => p.id) }) } catch (e) { setProblem(e.message); reload() }
  }

  const collections = [
    ['/admin/products', ShoppingBag, `Products (${products?.length ?? '…'})`, 'Every product, its photo, details and whether it is published.'],
    ['/admin/products?tab=categories', Layers, `Categories (${categories?.length ?? '…'})`, 'The groups and types that filter the Products page.'],
    ['/admin/reviews', Star, `Google reviews (${reviews.length})`, 'Reviews shown on the Home and About pages.'],
  ]

  return (
    <>
      <Heading eyebrow="Page management" title="Pages & content" text="Edit the words, pictures and sections of every page. Changes go live as soon as you save." />
      <h2 className="a-section-title">Core pages</h2>
      <div className="a-cards">
        {Object.entries(CORE).map(([key, page]) => (
          <div className="a-page-card" key={key}>
            <div><div><h3>{page.name}</h3><code>{page.path}</code></div><span className="a-icon"><FileText size={20} aria-hidden="true" /></span></div>
            <div>
              <Link className="button is-small" to={`/admin/pages/${key}`} aria-label={`Edit ${page.name}`}><Pencil size={15} aria-hidden="true" />Edit</Link>
              <a className="a-link is-quiet" href={page.path} target="_blank" rel="noreferrer" aria-label={`View ${page.name} on the website`}>View<ExternalLink size={14} aria-hidden="true" /></a>
            </div>
          </div>
        ))}
      </div>

      <h2 className="a-section-title">Content collections</h2>
      <div className="a-cards">
        {collections.map(([to, Icon, title, text]) => (
          <Link className="a-collection" key={to} to={to}>
            <span className="a-icon is-dark"><Icon size={20} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{text}</p></div>
          </Link>
        ))}
      </div>

      <h2 className="a-section-title">Support & policy pages<Link className="button is-small" to="/admin/pages/support/new"><FilePlus2 size={15} aria-hidden="true" />New page</Link></h2>
      <p className="a-intro">Published pages appear in the footer and on the Support page. Drafts stay private.</p>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      <section className="a-card" aria-label="Support pages">
        {!pages ? <div className="a-card-body"><Loading error={error} reload={reload} /></div> : (
          <ul className="a-rows">
            {pages.map((p, i) => {
              const notes = p.body.match(/\[[^\]]*\]/g)?.length ?? 0
              return (
                <li key={p.id}>
                  <div className="a-row">
                    <div><Link className="a-strong" to={`/admin/pages/support/${p.id}`}>{p.title}</Link><small><code>/support/{p.slug}</code>{notes > 0 && `, ${notes} ${notes === 1 ? 'note' : 'notes'} still to fill in`}</small></div>
                    <em className={`a-tag${p.published ? ' is-live' : ' is-soft'}`}>{p.published ? 'Published' : 'Draft'}</em>
                    <Link className="button is-outline is-small" to={`/admin/pages/support/${p.id}`} aria-label={`Edit ${p.title}`}><Pencil size={15} aria-hidden="true" />Edit</Link>
                    <Mover name={p.title} index={i} count={pages.length} onMove={move} />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}

/* ---------- A core page ---------- */

export function PageEditor() {
  const { page } = useParams()
  const core = CORE[page]
  if (!core) return <><Heading title="Page not found" /><Link className="a-link" to="/admin/pages">Back to pages</Link></>
  return <CoreEditor key={page} id={page} core={core} />
}

function CoreEditor({ id, core }) {
  const names = [core.words, core.more, core.layout && 'sections', core.layout && 'blocks'].filter(Boolean)
  const form = useSections(...names)
  const { original } = useContent()
  const content = ['home', 'about', 'products'].includes(core.words)
  const changed = content && JSON.stringify(form.get(core.words)) !== JSON.stringify(original[core.words])

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Pages" title={core.name} text={core.text}>
        <Link className="button is-outline" to="/admin/pages">All pages</Link>
        <a className="button is-outline" href={core.path} target="_blank" rel="noreferrer">View page<ExternalLink size={16} aria-hidden="true" /></a>
      </Heading>
      <div className={core.layout ? 'a-two is-wide-first' : 'a-grid'}>
        <div className="a-grid">
          <Words form={form} section={core.words} shape={original[core.words]} />
          {core.more && <Words form={form} section={core.more} shape={original[core.more]} title="On every product page" />}
          {core.more && <EnquiryButton form={form} />}
          {core.layout && <Blocks form={form} page={core.layout} />}
          {id === 'contact' && <p className="a-hint">The email, phone, address and social links are in Settings, Contact & social. The form’s questions are under Forms.</p>}
        </div>
        {core.layout && <Layout form={form} page={core.layout} />}
      </div>
      <SaveBar form={form}>
        {changed && <button type="button" className="a-link is-quiet" onClick={() => form.put(core.words, original[core.words])}>Put back the original wording</button>}
      </SaveBar>
    </form>
  )
}

/** What the button on every product does. */
const EnquiryButton = ({ form }) => (
  <Card title="When the enquiry button is pressed">
    <Select label="It opens" value={form.get('productPage.action')} onChange={(e) => form.put('productPage.action', e.target.value)}
      options={[['whatsapp', 'WhatsApp straight away'], ['form', 'A short form, kept under Leads']]}
      hint="WhatsApp is quickest for the visitor. The form asks the questions set under Forms, saves the answers as a lead, then continues in WhatsApp if that is switched on there." />
  </Card>
)

/** One card per part of the page, with a box for every piece of wording in it. */
function Words({ form, section, shape, title }) {
  const top = Object.entries(shape).filter(([key, v]) => typeof v === 'string' && !FIXED.includes(key))
  const parts = Object.entries(shape).filter(([, v]) => typeof v === 'object').map(([k, v]) => [k, k === 'cta' ? { button: v.button } : v])
  return (
    <>
      {top.length > 0 && (
        <Card title={title ?? 'Page'} text={title ? undefined : 'The title and description are also under SEO, Pages.'}>
          <div className="a-stack"><Tree form={form} section={section} shape={Object.fromEntries(top)} path={section} /></div>
        </Card>
      )}
      {parts.map(([key, inner]) => (
        <Card key={key} title={label(section, key)}>
          <div className="a-stack"><Tree form={form} section={section} shape={inner} path={`${section}.${key}`} /></div>
        </Card>
      ))}
    </>
  )
}

function Tree({ form, section, shape, path }) {
  return Object.entries(shape).map(([key, inner]) => {
    const at = `${path}.${key}`
    if (FIXED.includes(key)) return null
    if (key === 'image') {
      const type = FIRST[String(form.get(`${path}.to`) ?? '').split('category=')[1]]
      return <PhotoIn key={at} form={form} path={at} label="Picture" fallback={type && pictureOf({ type })} blank={type ? 'Use the 3D picture' : 'No picture'} hint={type ? 'Blank shows the first product of that category in 3D.' : 'Optional.'} />
    }
    if (key === 'to') return <LinkIn key={at} form={form} path={at} label={LABELS.to} pages={PLACES} />
    if (typeof inner === 'string') {
      const long = inner.length > 70 || LONG.includes(key)
      return (
        <In key={at} form={form} path={at} label={label(section, key, shape)} maxLength={600}
          {...(long ? { as: 'textarea', rows: inner.length > 180 ? 4 : 2 } : {})}
          count={key === 'pageTitle' ? 60 : key === 'meta' ? 155 : undefined} />
      )
    }
    if (Array.isArray(inner)) {
      const items = form.get(at)
      const set = (next) => form.put(at, next)
      return (
        <div className="a-items" key={at}>
          {items.map((item, i) => (
            <div className="a-item" key={i}>
              <p>{item.name || item.label || `${label(section, key)} ${i + 1}`}<Mover name={item.name || `item ${i + 1}`} index={i} count={items.length} onMove={(from, to) => set(moved(items, from, to))} /></p>
              <Tree form={form} section={section} shape={inner[i] ?? inner[0]} path={`${at}.${i}`} />
              {items.length > 1 && <DeleteButton what={item.name || `item ${i + 1}`} label="Remove" onDelete={() => set(items.filter((_, n) => n !== i))} />}
            </div>
          ))}
          {items.length < 12 && <button type="button" className="a-link" onClick={() => set([...items, blankOf(inner[0])])}>Add another</button>}
        </div>
      )
    }
    if (Object.keys(inner).every((k) => FIXED.includes(k))) return null
    return (
      <fieldset className="a-fieldset is-inner" key={at}>
        <legend>{label(section, key)}</legend>
        <Tree form={form} section={section} shape={inner} path={at} />
      </fieldset>
    )
  })
}

/** The page's sections: their order, whether they show, and the brand colour behind them. */
function Layout({ form, page }) {
  const known = PARTS[page]
  const list = placed(form.get('sections'), page)
  const fixed = list.filter((s) => known[s.id].fixed)
  const movable = list.filter((s) => !known[s.id].fixed)
  const set = (next) => form.put(`sections.${page}`, [...fixed, ...next])
  const change = (id, changes) => set(movable.map((s) => (s.id === id ? { ...s, ...changes } : s)))
  return (
    <Card title="Sections" text="Their order on the page, whether they show, and the background behind them." className="is-sticky" flush>
      <ul className="a-rows a-layout">
        {fixed.map((s) => <li key={s.id}><span>{known[s.id].name}<small>Always first</small></span></li>)}
        {movable.map((s, i) => {
          const about = known[s.id]
          return (
            <li key={s.id} className={s.show ? undefined : 'is-off'}>
              <span>{about.name}{s.id === 'reviews' && <small><Link className="a-link" to="/admin/reviews">Edit reviews</Link></small>}{about.own !== undefined && <small>{form.get(`blocks.items.${about.own}.title`) || 'Empty. Fill it in at the foot of this screen'}</small>}</span>
              <select aria-label={`Background of ${about.name}`} value={s.back} onChange={(e) => change(s.id, { back: e.target.value })}>
                {BACKS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
              {s.back === 'custom' && <input type="color" aria-label={`Colour behind ${about.name}`} value={s.colour || '#0a3329'} onChange={(e) => change(s.id, { colour: e.target.value })} />}
              <Toggle small label="Show" checked={s.show} onChange={(on) => change(s.id, { show: on })} />
              <Mover name={about.name} index={i} count={movable.length} onMove={(from, to) => set(moved(movable, from, to))} />
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

/** SAZAH's own sections: words, a picture and a button, to place anywhere on the Home and About pages. */
function Blocks({ form, page }) {
  const list = placed(form.get('sections'), page)
  return (
    <Card title="Your own sections" text="Write one, then switch it on under Sections and move it where you like. The same four are offered on the Home and About pages.">
      {form.get('blocks.items').map((block, i) => {
        const at = `blocks.items.${i}`
        const on = list.find((s) => PARTS[page][s.id].own === i)?.show
        return (
          <Group key={i} path={at} form={form} title={<>Section {i + 1}<small>{block.title || 'Empty'}</small></>} note={on ? <span className="a-tags"><em className="a-tag is-live">Shown on this page</em></span> : null}>
            <div className="a-stack">
              <In form={form} path={`${at}.title`} label="Heading" maxLength={120} />
              <In form={form} path={`${at}.text`} label="Text" as="textarea" rows={5} maxLength={1500} />
              <PhotoIn form={form} path={`${at}.image`} label="Picture" blank="No picture" hint="Optional. It is shown whole." />
              {block.image && <Select label="Picture on the" value={block.side} onChange={(e) => form.put(`${at}.side`, e.target.value)} options={[['right', 'Right'], ['left', 'Left']]} />}
              <div className="a-pair">
                <In form={form} path={`${at}.label`} label="Button" placeholder="See the collection" maxLength={60} />
                <LinkIn form={form} path={`${at}.to`} label="Button goes to" pages={SITE_PAGES} />
              </div>
            </div>
          </Group>
        )
      })}
    </Card>
  )
}

/* ---------- Support and policy pages ---------- */

export function SupportEditor() {
  const { id } = useParams()
  const { data, error, reload } = useLoad('pages')
  if (!data) return <><Heading title="Support page" /><Loading error={error} reload={reload} /></>
  const page = data.find((p) => String(p.id) === id)
  if (id !== 'new' && !page) return <><Heading title="Page not found" /><Link className="a-link" to="/admin/pages">Back to pages</Link></>
  return <SupportForm key={id} page={page} />
}

function SupportForm({ page }) {
  const navigate = useNavigate()
  const form = useForm(() => page ?? { title: '', meta: '', body: '', published: false })
  const { values: v, set } = form
  const bind = (name) => ({ path: name, form, value: v[name], onChange: (e) => set({ [name]: e.target.value }) })
  const notes = v.body.match(/\[[^\]]*\]/g)?.length ?? 0

  async function submit(event) {
    event.preventDefault()
    let saved
    const done = await form.save(async (values) => { saved = await (page ? api('PUT', `pages/${page.id}`, values) : api('POST', 'pages', values)); return saved })
    if (done && !page) navigate(`/admin/pages/support/${saved.id}`, { replace: true })
  }

  async function remove() {
    await api('DELETE', `pages/${page.id}`)
    form.release()
    navigate('/admin/pages')
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading eyebrow="Support & policy pages" title={page ? page.title : 'New page'}>
        <Link className="button is-outline" to="/admin/pages">All pages</Link>
        {page?.published && <a className="button is-outline" href={`/support/${page.slug}`} target="_blank" rel="noreferrer">View page<ExternalLink size={16} aria-hidden="true" /></a>}
      </Heading>
      <div className="a-editor is-even">
        <Card title="Page">
          <div className="a-stack">
            <Field label="Title" maxLength={120} {...bind('title')} />
            <Field label="Description in search results" as="textarea" rows={2} maxLength={200} count={155} {...bind('meta')} />
            <Field label="Page text" as="textarea" rows={18} maxLength={40000} {...bind('body')}
              hint="Start a line with ## for a heading, or - for a list. Replace every [square bracket] note with your own answer before publishing." />
            {notes > 0 && <p className="a-alert is-warn">{notes} {notes === 1 ? 'note' : 'notes'} in [square brackets] still to replace. The page can be saved as a draft until then.</p>}
            <Toggle label="Published" hint="Visitors can see it, in the footer and on the Support page." checked={v.published} onChange={(on) => set({ published: on })} />
          </div>
        </Card>
        <section className="a-preview" aria-label="Preview">
          <p className="a-eyebrow">Preview</p>
          <h2 className="a-preview-title">{v.title || 'Title'}</h2>
          <RichText text={v.body} />
        </section>
      </div>
      <SaveBar form={form} label={page ? 'Save page' : 'Add page'}>
        {page && <DeleteButton what={page.title} onDelete={remove} />}
      </SaveBar>
    </form>
  )
}
