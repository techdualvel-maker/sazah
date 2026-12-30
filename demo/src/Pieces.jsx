import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import { modelOf, roomOf, STAND } from './models.js'
import { categoryOf, pictureOf, pieces } from './pieces.js'
import { Go, Key } from './Shell.jsx'
import Stage from './Stage.jsx'

export function Vault() {
  const copy = site.products
  const [params, setParams] = useSearchParams()
  const chosen = params.get('category')
  const pick = (slug) => setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true })
  const list = pieces().filter((p) => !chosen || p.category === chosen)
  return (
    <section className="vault">
      <title>{`${copy.pageTitle} (demo)`}</title>
      <div className="wrap vault-head">
        <h1>{copy.title}</h1>
        <div role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={!chosen} onClick={() => pick(null)}>All</button>
          {copy.categories.map((c) => <button key={c.slug} type="button" aria-pressed={chosen === c.slug} onClick={() => pick(c.slug)}>{c.name}</button>)}
        </div>
      </div>
      <ul className={chosen ? 'is-some' : ''}>
        {list.map((p) => (
          <li key={p.slug}>
            <Link to={`/products/${p.slug}`} viewTransition style={{ background: roomOf(p.type)[0] }}>
              <img src={pictureOf(p)} alt="" width="1200" height="1200" loading="lazy" />
              <span><strong>{p.name}</strong><span>{p.summary}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Piece() {
  const { slug } = useParams()
  const all = pieces()
  const piece = all.find((p) => p.slug === slug)
  if (!piece) return <Navigate to="/products" replace />
  const model = modelOf(piece.type)
  const next = all[(all.indexOf(piece) + 1) % all.length]
  const details = (piece.details ?? []).filter((d) => d.value)
  const poses = (_, narrow) => {
    const size = STAND[model].s * (narrow ? 0.63 : 1.08)
    return { room: roomOf(piece.type), [model]: { x: 0, y: STAND[model].y * size + (narrow ? (model === 'silk' ? 0.5 : 0.85) : 0), s: size, above: piece.type, below: piece.type, ring: 0.3 } }
  }
  return (
    <article className="piece film" key={slug}>
      <title>{`${piece.name} | SAZAH (demo)`}</title>
      {piece.image ? <img className="piece-photo" src={piece.image} alt={piece.imageAlt || piece.name} />
        : <Stage models={[model]} poses={poses} rootSelector=".piece" picture={pictureOf(piece)} />}
      <div className="piece-words">
        <p>{categoryOf(piece)?.name}</p>
        <h1>{piece.name}</h1>
        <p>{piece.description || piece.summary}</p>
        {details.length > 0 && <dl>{details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
        <Key href={whatsapp(`Hello SAZAH, I would like to know more about ${piece.name}.`)}>Ask on WhatsApp</Key>
      </div>
      <div className="piece-next">
        {!piece.image && <p>{model === 'silk' ? 'Move up and down to run the ring along the cloth. Drag to turn it.' : 'Drag to turn it.'}</p>}
        <Go to={`/products/${next.slug}`}>Next: {next.name}</Go>
      </div>
    </article>
  )
}
