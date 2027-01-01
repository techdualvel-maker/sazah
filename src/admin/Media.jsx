import { useState } from 'react'
import { ImageOff, Upload } from 'lucide-react'
import { DRAWINGS, SCENES, drawn } from '../content/drawings.js'
import { api, uploadPhoto } from './api.js'
import { Copy, DeleteButton, Dialog, Empty, Field, Heading, Loading, SaveBar, day, useContent, useForm, useLoad, usesOf } from './parts.jsx'

/** The drawn illustrations that ship with the website. They can be chosen but not changed or deleted. */
const BUILT_IN = [...Object.values(DRAWINGS), ...Object.values(SCENES)]
  .filter(([file], i, all) => all.findIndex(([f]) => f === file) === i)
  .map(([file, , alt]) => ({ path: drawn(file), name: `${file}.webp`, alt, builtIn: true }))

/** Pictures uploaded here, newest first, then the built-in ones. */
function useLibrary(uploadsOnly) {
  const media = useLoad('media')
  const items = media.data && [...media.data, ...(uploadsOnly ? [] : BUILT_IN)]
  return { ...media, items }
}

/** Sends each file in turn, so one that fails does not stop the rest. */
async function sendAll(files, onDone) {
  const failed = []
  let last = null
  for (const file of files) {
    try { last = await uploadPhoto(file); onDone(last) } catch (error) { failed.push(`${file.name}: ${error.message}`) }
  }
  return { failed, last }
}

function Drop({ onFiles, busy }) {
  const [over, setOver] = useState(false)
  const take = (list) => { const files = [...list].filter((f) => f.type.startsWith('image/')); if (files.length) onFiles(files) }
  return (
    <label className={`a-drop a-file${over ? ' is-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files) }}>
      <span><Upload size={20} aria-hidden="true" /></span>
      <p>{busy ? 'Uploading…' : 'Drop pictures here or click to upload'}</p>
      <small>JPG, PNG or WebP up to 10 MB. Large photos are resized to 1600 px and saved as WebP.</small>
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => { take(e.target.files); e.target.value = '' }} />
    </label>
  )
}

function Tile({ item, uses, onOpen, compact }) {
  const noAlt = !item.builtIn && !item.alt
  return (
    <li>
      <button type="button" onClick={() => onOpen(item)} aria-label={`${compact ? 'Choose' : 'Open'} ${item.name || 'picture'}`}>
        <figure>
          <img src={item.path} alt="" loading="lazy" width="240" height="180" />
          <em className={`a-tag${item.builtIn ? ' is-soft' : ''}`}>{item.builtIn ? 'Built-in' : 'Uploaded'}</em>
        </figure>
        <div>
          <span>{item.name || 'Untitled picture'}</span>
          {noAlt ? <small className="is-warn">No description</small> : <small>{item.alt}</small>}
          {!compact && <small>{uses ? `Used in ${uses} ${uses === 1 ? 'place' : 'places'}` : 'Not used'}</small>}
        </div>
      </button>
    </li>
  )
}

export default function Media() {
  const { items, error, reload, setData } = useLibrary(false)
  const { saved } = useContent()
  const products = useLoad('products').data
  const stock = useLoad('inventory').data?.items
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState([])
  const [open, setOpen] = useState(null)

  const heading = (
    <Heading eyebrow="Media" title="Media library" text="Every picture on the website. Open one to copy its address or write its description, the text that screen readers and Google use.">
      <label className="button a-file"><Upload size={17} aria-hidden="true" />Upload pictures
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => { upload([...e.target.files]); e.target.value = '' }} />
      </label>
    </Heading>
  )
  if (!items) return <>{heading}<Loading error={error} reload={reload} /></>

  async function upload(files) {
    if (!files.length) return
    setBusy(true)
    const result = await sendAll(files, (item) => setData((now) => [item, ...now]))
    setFailed(result.failed)
    setBusy(false)
  }

  const uses = (item) => usesOf(item.path, saved, products) + (stock ?? []).filter((i) => i.image === item.path).length + (item.builtIn ? (products ?? []).filter((p) => !p.image && drawn(DRAWINGS[p.type]?.[0]) === item.path).length : 0)
  const groups = {
    all: ['All pictures', () => true],
    uploaded: ['Uploaded', (i) => !i.builtIn],
    builtIn: ['Built-in', (i) => i.builtIn],
    noAlt: ['Missing description', (i) => !i.builtIn && !i.alt],
  }
  const wanted = search.trim().toLowerCase()
  const shown = items.filter(groups[filter][1]).filter((i) => !wanted || `${i.name} ${i.alt} ${i.path}`.toLowerCase().includes(wanted))

  return (
    <>
      {heading}
      <Drop onFiles={upload} busy={busy} />
      {failed.length > 0 && <div className="a-alert" role="alert">{failed.map((f) => <p key={f}>{f}</p>)}</div>}
      <div className="a-tabs is-bar" role="group" aria-label="Show">
        {Object.entries(groups).map(([id, [name, test]]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{name} ({items.filter(test).length})</button>)}
      </div>
      <section className="a-card" aria-label="Pictures">
        <div className="a-card-body"><Field label="Search" type="search" placeholder="Name, address or description" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        {shown.length
          ? <ul className="a-library">{shown.map((item) => <Tile key={item.path} item={item} uses={uses(item)} onOpen={setOpen} />)}</ul>
          : <Empty icon={ImageOff} title={wanted ? 'No picture matches' : 'Nothing here yet'}>{filter === 'noAlt' && !wanted ? 'Every uploaded picture has a description.' : 'Upload a picture above.'}</Empty>}
      </section>
      {open && (
        <Detail key={open.path} item={open} uses={uses(open)} onClose={() => setOpen(null)}
          onSaved={(next) => { setData((now) => now.map((i) => (i.id === next.id ? next : i))); setOpen(next) }}
          onDeleted={() => { setData((now) => now.filter((i) => i.id !== open.id)); setOpen(null) }} />
      )}
    </>
  )
}

function Detail({ item, uses, onClose, onSaved, onDeleted }) {
  const form = useForm(() => ({ name: item.name, alt: item.alt }))
  const address = `${location.origin}${item.path}`
  const submit = async (event) => {
    event.preventDefault()
    let next
    if (await form.save(async (values) => { next = await api('PUT', `media/${item.id}`, values) })) onSaved(next)
  }
  return (
    <Dialog title={item.name || 'Picture'} onClose={onClose} side>
      <img className="a-big" src={item.path} alt={item.alt} />
      <dl className="a-facts">
        {item.width > 0 && <div><dt>Size</dt><dd>{item.width} × {item.height} px</dd></div>}
        {item.createdAt && <div><dt>Uploaded</dt><dd>{day(item.createdAt)}</dd></div>}
        <div><dt>Used</dt><dd>{uses ? `In ${uses} ${uses === 1 ? 'place' : 'places'}` : 'Not used yet'}</dd></div>
      </dl>
      <div className="a-link-box"><code>{address}</code><Copy text={address} label="Copy address" /></div>
      {item.builtIn ? (
        <p className="a-hint">A drawn illustration that comes with the website. It can be chosen anywhere a picture is asked for, but not changed or deleted. Its description: “{item.alt}”</p>
      ) : (
        <form className="a-stack" onSubmit={submit} noValidate>
          <Field label="Name" hint="Only for finding it here." maxLength={160} path="name" form={form} value={form.values.name} onChange={(e) => form.set({ name: e.target.value })} />
          <Field label="Description" as="textarea" rows={3} maxLength={200} path="alt" form={form} value={form.values.alt} onChange={(e) => form.set({ alt: e.target.value })}
            hint="What the picture shows, in a sentence, such as “A rose chiffon hijab draped over a gold rail”. Read aloud to people who cannot see it, and used by Google." />
          <SaveBar form={form} label="Save picture">
            {uses
              ? <span className="a-hint">In use, so it cannot be deleted. Replace it where it appears first.</span>
              : <DeleteButton what={item.name || 'this picture'} onDelete={async () => { await api('DELETE', `media/${item.id}`); form.release(); onDeleted() }} />}
          </SaveBar>
        </form>
      )}
    </Dialog>
  )
}

/** Choose a picture from the library, or upload a new one, for a picture field. */
export function PhotoPicker({ uploadsOnly, onClose, onPick }) {
  const { items, error, reload, setData } = useLibrary(uploadsOnly)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState([])
  const [search, setSearch] = useState('')
  const upload = async (files) => {
    setBusy(true)
    const { failed: wrong, last } = await sendAll(files, (item) => setData((now) => [item, ...now]))
    setBusy(false)
    setFailed(wrong)
    if (last && files.length === 1) onPick(last)
  }
  const wanted = search.trim().toLowerCase()
  const shown = items?.filter((i) => !wanted || `${i.name} ${i.alt}`.toLowerCase().includes(wanted))
  return (
    <Dialog title="Choose a picture" onClose={onClose} wide>
      <Drop onFiles={upload} busy={busy} />
      {failed.length > 0 && <div className="a-alert" role="alert">{failed.map((f) => <p key={f}>{f}</p>)}</div>}
      {uploadsOnly && <p className="a-hint">Only pictures you upload can be used here.</p>}
      {!items ? <Loading error={error} reload={reload} /> : (
        <>
          <Field label="Search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          {shown.length
            ? <ul className="a-library is-picker">{shown.map((item) => <Tile key={item.path} item={item} onOpen={onPick} compact />)}</ul>
            : <p className="a-none">No pictures yet. Upload one above.</p>}
        </>
      )}
    </Dialog>
  )
}
