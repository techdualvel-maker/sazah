import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Boxes, Check as Tick, Minus, Package, Plus, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react'
import { api } from './api.js'
import { asText, checkOf, platform, platforms, sizeOf } from '../content/platforms.js'
import { Card, Copy, DeleteButton, Empty, Field, Heading, Loading, PhotoField, SaveBar, Select, Tabs, useForm, useLoad, when } from './parts.jsx'

const NEW = { name: '', sku: '', image: '', facts: { kind: '', material: '', colour: '', size: '', pack: '', notes: '' }, price: '', mrp: '', quantity: 0 }
const names = platforms.map((p) => p.name)
const allNames = `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

/* ---------- The list ---------- */

export function InventoryList({ user }) {
  const { data, error, reload, setData } = useLoad('inventory')
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'ai' ? 'ai' : 'items'
  return (
    <>
      <Heading eyebrow="Selling online" title="Inventory & listings" text={`Add a photo and a few details, and get a listing ready to paste into ${allNames}.`}>
        {tab === 'items' && <Link className="button" to="/admin/inventory/new"><Plus size={17} aria-hidden="true" />Add item</Link>}
      </Heading>
      <Tabs bar label="Show" value={tab} onChange={(id) => setParams(id === 'items' ? {} : { tab: id }, { replace: true })}
        tabs={[{ id: 'items', name: 'Items', icon: Boxes }, { id: 'ai', name: 'AI writer', icon: Sparkles }]} />
      {!data ? <Loading error={error} reload={reload} />
        : tab === 'ai' ? <Writer ai={data.ai} owner={user.role === 'owner'} onChange={(ai) => setData((now) => ({ ...now, ai }))} />
          : <Items data={data} setItems={(items) => setData((now) => ({ ...now, items: items(now.items) }))} />}
    </>
  )
}

const Connect = () => <p className="a-alert is-warn">The AI writer is not connected yet. <Link className="a-link" to="/admin/inventory?tab=ai">Connect it once</Link>, and it writes the listings for you. Until then you can keep stock and type listings yourself.</p>

function Items({ data, setItems }) {
  const { items, ai } = data
  const [search, setSearch] = useState('')
  const [problem, setProblem] = useState('')
  const wanted = search.trim().toLowerCase()
  const shown = items.filter((i) => `${i.name} ${i.sku} ${i.facts.kind} ${i.facts.colour}`.toLowerCase().includes(wanted))
  const count = async (id, by) => {
    setProblem('')
    try {
      const { quantity } = await api('POST', 'inventory/count', { id, by })
      setItems((now) => now.map((i) => (i.id === id ? { ...i, quantity } : i)))
    } catch (error) { setProblem(error.message) }
  }
  return (
    <div className="a-grid">
      {!ai.ready && <Connect />}
      <ul className="a-tiles">
        <li className="a-tile is-first"><span>Items</span><strong>{items.length}</strong><small>In your inventory</small></li>
        <li className="a-tile"><span>Pieces in stock</span><strong>{items.reduce((sum, i) => sum + i.quantity, 0)}</strong><small>Across all items</small></li>
        <li className="a-tile"><span>Out of stock</span><strong>{items.filter((i) => !i.quantity).length}</strong><small>Nothing left to sell</small></li>
        <li className="a-tile"><span>Fully listed</span><strong>{items.filter((i) => platforms.every((p) => i.ready.includes(p.id))).length}</strong><small>Written for every platform</small></li>
      </ul>
      {items.length > 0 && <Field label="Find an item" type="search" placeholder="Name, SKU or colour" value={search} onChange={(e) => setSearch(e.target.value)} />}
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      <section className="a-card" aria-label="Items">
        {shown.length ? (
          <ul className="a-rows">
            {shown.map((i) => (
              <li key={i.id} className="a-product">
                {i.image ? <img src={i.image} alt="" width="60" height="60" loading="lazy" /> : <span className="a-icon"><Package size={22} aria-hidden="true" /></span>}
                <div><Link className="a-strong" to={`/admin/inventory/${i.id}`}>{i.name}</Link><small>{[i.sku, i.facts.colour, i.price && `₹${i.price}`].filter(Boolean).join(' · ')}</small></div>
                <span className="a-tags">{platforms.map((p) => <em key={p.id} className={`a-tag${i.ready.includes(p.id) ? ' is-live' : ' is-soft'}`}>{p.name}<span className="sr-only">{i.ready.includes(p.id) ? ': written' : ': not written'}</span></em>)}</span>
                <span className="a-counter" role="group" aria-label={`Stock of ${i.name}`}>
                  <button type="button" disabled={!i.quantity} onClick={() => count(i.id, -1)} aria-label={`One less ${i.name}`}><Minus size={17} /></button>
                  <b aria-live="polite">{i.quantity}<small>{i.quantity ? 'in stock' : 'sold out'}</small></b>
                  <button type="button" onClick={() => count(i.id, 1)} aria-label={`One more ${i.name}`}><Plus size={17} /></button>
                </span>
              </li>
            ))}
          </ul>
        ) : items.length ? <p className="a-none">Nothing matches “{search}”.</p>
          : <Empty icon={Boxes} title="No items yet"><p>Add your first product photo to start.</p></Empty>}
      </section>
    </div>
  )
}

/* ---------- Connecting the AI writer ---------- */

const KeySteps = () => (
  <ol className="a-steps">
    <li>Open <a href="https://platform.claude.com" target="_blank" rel="noreferrer">platform.claude.com</a> and make an account. It is separate from a claude.ai subscription.</li>
    <li>Under Billing, add some credit. You can also set a monthly limit there.</li>
    <li>Under API keys, create a key and copy it.</li>
    <li>Paste it here.</li>
  </ol>
)

function KeyForm({ label = 'Claude API key', button = 'Connect', onConnect }) {
  const form = useForm({ key: '' })
  const submit = (event) => {
    event.preventDefault()
    form.save(async ({ key }) => { onConnect(await api('PUT', 'ai/key', { key: key.trim() })); return { key: '' } })
  }
  return (
    <form className="a-stack" onSubmit={submit} noValidate>
      <Field label={label} type="password" autoComplete="off" spellCheck={false} placeholder="sk-ant-…" path="key" form={form} value={form.values.key} onFocus={(e) => e.target.select()} onChange={(e) => form.set({ key: e.target.value })}
        hint="Checked with Claude before it is saved." />
      {form.state.status === 'error' && <p className="a-alert" role="alert">{form.state.message}</p>}
      <div className="a-actions"><button className="button" disabled={!form.values.key.trim() || form.state.status === 'saving'}>{form.state.status === 'saving' ? 'Checking…' : button}</button><span role="status">{form.state.status === 'saved' && !form.dirty ? 'Connected.' : ''}</span></div>
    </form>
  )
}

function Writer({ ai, owner, onChange }) {
  return (
    <div className="a-two is-wide-first">
      <Card title={ai.ready ? 'The AI writer is connected' : 'Connect the AI writer'} text={ai.ready ? `Using the key that ends in ${ai.ending}.` : 'Once only. It takes about five minutes.'}
        action={ai.ready && owner && !ai.inFile && <DeleteButton what="the key" label="Disconnect" onDelete={async () => onChange(await api('DELETE', 'ai/key'))} />}>
        <div className="a-stack">
          {!ai.ready && <KeySteps />}
          {ai.inFile ? <p>The key is set in sazah-config.php on your hosting. Change it there.</p>
            : !owner ? <p>Ask an owner of this admin to {ai.ready ? 'change' : 'connect'} it.</p>
              : <KeyForm label={ai.ready ? 'Use a different key' : undefined} onConnect={onChange} />}
        </div>
      </Card>
      <Card title="Good to know">
        <div className="a-stack">
          <p>The item’s photo and information are sent to Claude, made by Anthropic, each time you press write. Nothing else from your website is sent.</p>
          <p>Claude charges your account a small amount for every listing it writes.</p>
          <p>The key stays on your server. Nobody can read it back here, and it is left out of backups.</p>
        </div>
      </Card>
    </div>
  )
}

/* ---------- One item ---------- */

export function InventoryItem({ user }) {
  const { id } = useParams()
  return id === 'new' ? <NewItem /> : <SavedItem key={id} id={id} owner={user.role === 'owner'} />
}

function NewItem() {
  const { data, error, reload } = useLoad('inventory')
  const products = useLoad('products')
  if (!data) return <><Heading eyebrow="Inventory & listings" title="New item" /><Loading error={error} reload={reload} /></>
  return <Editor ai={data.ai} products={products.data ?? []} listings={{}} />
}

function SavedItem({ id, owner }) {
  const { data, error, reload } = useLoad(`inventory/${id}`)
  if (!data) return <><Heading eyebrow="Inventory & listings" title="Item" /><Loading error={error} reload={reload} /></>
  return <Editor item={data.item} ai={data.ai} listings={data.listings} owner={owner} />
}

function Editor({ item, ai: known, listings: start, products, owner }) {
  const navigate = useNavigate()
  const arriving = useLocation().state?.write // a new item, saved with "write my listings"
  const form = useForm(() => item ?? NEW)
  const [ai, setAi] = useState(known)
  const [listings, setListings] = useState(start)
  const unwritten = platforms.map((p) => p.id).filter((id) => !listings[id])
  const [busy, setBusy] = useState({}) // platform id: true while it is being written, or what went wrong
  const [tab, setTab] = useState(platforms[0].id)
  const { values: v, set } = form
  const bind = (name) => ({ path: name, form, value: v[name], onChange: (e) => set({ [name]: e.target.value }) })
  const fact = (name) => ({ path: name, form, value: v.facts[name], onChange: (e) => set((now) => ({ facts: { ...now.facts, [name]: e.target.value } })) })
  const working = Object.values(busy).includes(true)

  const store = () => form.save(async (values) => (await api('PUT', `inventory/${item.id}`, { ...values, quantity: Number(values.quantity) })).item)

  /** Writes for each platform at the same time; each appears as soon as it is ready. */
  async function write(ids) {
    if (form.dirty && !(await store())) return
    setBusy((now) => ({ ...now, ...Object.fromEntries(ids.map((id) => [id, true])) }))
    await Promise.all(ids.map(async (id) => {
      let result = null
      try {
        const made = await api('POST', `listings/${item.id}`, { platform: id })
        setListings((now) => ({ ...now, [id]: made }))
      } catch (error) { result = error.message }
      setBusy((now) => ({ ...now, [id]: result }))
    }))
  }
  const [begun, setBegun] = useState(false)
  if (arriving && !begun && item) {
    setBegun(true)
    queueMicrotask(() => {
      navigate('.', { replace: true, state: null }) // a reload must not write, and charge, again
      write(platforms.map((p) => p.id))
    })
  }

  async function submit(event) {
    event.preventDefault()
    if (item) {
      if ((await store()) && ai.ready && unwritten.length === platforms.length && !working) write(unwritten)
      return
    }
    const thenWrite = event.nativeEvent.submitter?.value === 'write'
    let id
    if (await form.save(async (values) => { id = (await api('POST', 'inventory', { ...values, quantity: Number(values.quantity) })).item.id })) {
      form.release()
      navigate(`/admin/inventory/${id}`, { replace: true, state: thenWrite ? { write: true } : null })
    }
  }

  const copyProduct = (e) => {
    const p = products.find((x) => String(x.id) === e.target.value)
    if (!p) return
    const detail = (word) => p.details.find((d) => d.label.toLowerCase().includes(word))?.value ?? ''
    set({
      name: p.name, image: p.image,
      facts: { ...NEW.facts, kind: p.type, material: detail('fabric') || detail('material'), colour: detail('colo'), size: detail('size'), notes: [p.summary, p.description, ...p.details.map((d) => `${d.label}: ${d.value}`)].filter(Boolean).join('\n') },
    })
  }

  return (
    <>
      <Heading eyebrow="Inventory & listings" title={item ? item.name : 'New item'}>
        <Link className="button is-outline" to="/admin/inventory">All items</Link>
      </Heading>
      {!ai.ready && !item && <div className="a-grid a-gap"><Connect /></div>}
      <div className={item ? 'a-item-editor' : undefined}>
        <form onSubmit={submit} noValidate>
          <div className={item ? 'a-grid' : 'a-two'}>
            <Card title="Photo and name">
              <div className="a-stack">
                <PhotoField label="Product photo" value={v.image} onChange={(image) => set({ image })} blank="Remove" uploadsOnly hint="One clear photo of the product. The writer looks at it." />
                {!item && products.length > 0 && <Select label="Or start from a product on your website" defaultValue="" onChange={copyProduct} options={[['', 'Choose a product'], ...products.map((p) => [String(p.id), p.name])]} />}
                <Field label="Product name" maxLength={160} placeholder="Red stone flower pendant" {...bind('name')} />
                <div className="a-pair">
                  <Field label="SKU" maxLength={60} placeholder="SZ-NP-001" {...bind('sku')} />
                  <Field label="Pieces in stock" type="number" min={0} step={1} inputMode="numeric" {...bind('quantity')} />
                </div>
                <div className="a-pair">
                  <Field label="Selling price (₹)" inputMode="decimal" {...bind('price')} />
                  <Field label="MRP (₹)" inputMode="decimal" {...bind('mrp')} />
                </div>
              </div>
            </Card>
            <Card title="Information" text="Fill what you know. The more you give, the better the listing.">
              <div className="a-stack">
                <div className="a-pair">
                  <Field label="What it is" maxLength={80} placeholder="Necklace" {...fact('kind')} />
                  <Field label="Colour" maxLength={120} placeholder="Gold with red stones" {...fact('colour')} />
                </div>
                <Field label="Material" maxLength={120} placeholder="Gold-plated brass" hint="Only what is true. The writer never guesses it." {...fact('material')} />
                <div className="a-pair">
                  <Field label="Size" maxLength={120} placeholder="Chain 45 cm" {...fact('size')} />
                  <Field label="In the pack" maxLength={160} placeholder="1 pendant with chain" {...fact('pack')} />
                </div>
                <Field label="Anything else" as="textarea" rows={4} maxLength={2000} placeholder="Occasion, care, who it suits" {...fact('notes')} />
              </div>
            </Card>
          </div>
          {item ? (
            <SaveBar form={form} label="Save item" saved="Saved.">
              <DeleteButton what={item.name} onDelete={async () => { await api('DELETE', `inventory/${item.id}`); form.release(); navigate('/admin/inventory') }} />
            </SaveBar>
          ) : (
            <div className="a-savebar is-dirty">
              {form.state.status === 'error' && <p className="a-alert" role="alert">{form.state.message}</p>}
              {ai.ready && <button className="button is-gold" value="write" disabled={form.state.status === 'saving'}><Sparkles size={17} aria-hidden="true" />Save and write my listings</button>}
              <button className={`button${ai.ready ? ' is-outline' : ''}`} value="save" disabled={form.state.status === 'saving'}>Save item</button>
            </div>
          )}
        </form>

        {item && (
          <section className="a-card" aria-label="Listings">
            <header>
              <Tabs label="Platform" value={tab} onChange={setTab} tabs={platforms.map((p) => ({ id: p.id, name: p.name, icon: busy[p.id] === true ? Turning : listings[p.id] ? Tick : undefined }))} />
              {ai.ready && <WriteButton gold label="Write all" again={Object.keys(listings).length > 0} what="every platform" disabled={working} onWrite={() => write(platforms.map((p) => p.id))} />}
            </header>
            {platforms.map((p) => (
              <div key={p.id} hidden={p.id !== tab}>
                <Listing key={listings[p.id]?.updatedAt ?? 'blank'} itemId={item.id} platform={p} listing={listings[p.id]} busy={busy[p.id]} ready={ai.ready} owner={owner}
                  onConnect={(next) => { setAi(next); write(unwritten) }}
                  onWrite={() => write([p.id])} onSaved={(made) => setListings((now) => ({ ...now, [p.id]: { ...made, kept: true } }))} />
              </div>
            ))}
          </section>
        )}
      </div>
    </>
  )
}

const Turning = (props) => <RefreshCw {...props} className="a-turning" />

/** Asks first when there are words to replace. */
function WriteButton({ label, again, what, gold, disabled, onWrite }) {
  const [asking, setAsking] = useState(false)
  if (asking && !disabled) {
    return (
      <span className="a-delete" role="group" aria-label={`Write ${what} again?`}>
        <span>Replace the words for {what}?</span>
        <button type="button" className="a-link" autoFocus onClick={() => { setAsking(false); onWrite() }}>Yes, write again</button>
        <button type="button" className="a-link is-quiet" onClick={() => setAsking(false)}>Keep</button>
      </span>
    )
  }
  return <button type="button" className={`button is-small ${gold ? 'is-gold' : 'is-outline'}`} disabled={disabled} onClick={() => (again ? setAsking(true) : onWrite())}><Sparkles size={16} aria-hidden="true" />{label}</button>
}

const blankFor = ({ fields }) => Object.fromEntries(fields.map((f) => [f.key, f.kind === 'list' ? Array(f.count).fill('') : '']))

function Listing({ itemId, platform: p, listing, busy, ready, owner, onConnect, onWrite, onSaved }) {
  const [byHand, setByHand] = useState(false)
  const form = useForm(() => ({ ...blankFor(p), ...listing?.value }))
  const { values: v, set } = form
  const writing = busy === true
  const empty = !listing && !form.dirty
  const checks = checkOf(platform(p.id), v)
  const submit = (event) => {
    event.preventDefault()
    form.save(async (value) => { const made = await api('PUT', `listings/${itemId}`, { platform: p.id, value }); onSaved(made); return made.value })
  }
  if (!ready && !listing && !byHand) {
    return (
      <div className="a-card-body a-stack">
        <h3>One step left: connect the AI writer</h3>
        <p>It looks at your photo and information, then writes the title, bullet points, description and keywords for {allNames}. It needs a key once. After that, every item is written for you.</p>
        {owner ? <><KeySteps /><KeyForm button="Connect and write my listings" onConnect={onConnect} /></> : <p>Ask an owner of this admin to connect it.</p>}
        <div><button type="button" className="a-link is-quiet" onClick={() => setByHand(true)}>I’ll type this one myself</button></div>
      </div>
    )
  }
  return (
    <form className="a-card-body a-stack" onSubmit={submit} noValidate aria-busy={writing}>
      {writing && <p className="a-note" role="status"><Turning size={20} aria-hidden="true" />Writing for {p.name}. This usually takes under a minute. You can look at the other tabs meanwhile.</p>}
      {typeof busy === 'string' && <p className="a-alert" role="alert">{busy}</p>}
      <div className="a-listing-top">
        <p className="a-hint">{listing ? `Last changed ${when(listing.updatedAt)}` : `Nothing written for ${p.name} yet.`}</p>
        <div className="a-actions">
          {ready && <WriteButton label={listing ? 'Write again' : `Write for ${p.name}`} again={!empty} what={p.name} disabled={writing} onWrite={onWrite} />}
          {!empty && <Copy text={asText(p, v)} label="Copy everything" />}
        </div>
      </div>
      {listing?.ask.length > 0 && (
        <div className="a-note"><div><strong>Worth adding or checking</strong><ul className="a-asks">{listing.ask.map((line) => <li key={line}>{line}</li>)}</ul></div></div>
      )}
      <fieldset className="a-fieldset" disabled={writing}>
        {p.fields.map((f) => (f.kind === 'list' ? (
          <div key={f.key} className="a-field">
            <div className="a-boxhead"><p className="a-label">{f.label}</p>{!empty && <Copy text={v[f.key].filter(Boolean).join('\n')} label="Copy all" />}</div>
            {f.hint && <p className="a-hint">{f.hint}</p>}
            {v[f.key].map((line, i) => <Box key={i} field={f} label={`${i + 1}`} spoken={`${f.label} ${i + 1}`} value={line} rows={2} onChange={(text) => set((now) => ({ [f.key]: now[f.key].map((x, n) => (n === i ? text : x)) }))} />)}
          </div>
        ) : <Box key={f.key} field={f} label={f.label} hint={f.hint} value={v[f.key]} rows={{ long: 9, words: 3, short: 2 }[f.kind] ?? (f.max > 75 ? 2 : 1)} onChange={(text) => set({ [f.key]: text })} />))}
      </fieldset>
      {!empty && (
        <div className="a-item" aria-label="Search check" role="group">
          <h3>Search check</h3>
          <ul className="a-checks">{checks.map(([good, text]) => <li key={text} className={good ? undefined : 'is-off'}>{good ? <Tick size={18} aria-label="Good:" /> : <TriangleAlert size={18} aria-label="Look at this:" />}{text}</li>)}</ul>
        </div>
      )}
      <div className="a-listing-top">
        {form.state.status === 'error' && <p className="a-alert" role="alert">{form.state.message}</p>}
        <div className="a-actions"><button className="button" disabled={!form.dirty || writing || form.state.status === 'saving'}>{form.state.status === 'saving' ? 'Saving…' : `Save ${p.name} listing`}</button><p role="status">{form.dirty ? 'Not saved yet' : listing?.kept ? 'Saved.' : ''}</p></div>
      </div>
    </form>
  )
}

/** One box of a listing, with its length and its own copy button. */
function Box({ field, label, spoken, hint, value, rows, onChange }) {
  const size = sizeOf(field, value)
  const oneLine = field.kind !== 'long'
  return (
    <div className="a-box">
      <Field label={<>{spoken ? <><span aria-hidden="true">{label}</span><span className="sr-only">{spoken}</span></> : label}<small className={size > field.max ? 'is-over' : undefined}>{size} of {field.firm ? '' : 'about '}{field.max}{field.unit ? ` ${field.unit}` : ''}</small></>}
        hint={hint} as="textarea" rows={rows} maxLength={field.kind === 'list' ? 1000 : 6000} value={value} onChange={(e) => onChange(oneLine ? e.target.value.replace(/\n+/g, ' ') : e.target.value)} />
      <Copy text={value} label="Copy" />
    </div>
  )
}
