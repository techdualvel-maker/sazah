import { useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import { CLOTHS, METALS, wornBy } from './colours.js'
import { modelOf, roomOf, STAND } from './models.js'
import { categories, categoryOf, pictureOf, pieces } from './pieces.js'
import { Go, Key } from './Shell.jsx'
import Stage from './Stage.jsx'

export function Vault() {
  const copy = site.products
  const [params, setParams] = useSearchParams()
  const chosen = params.get('category')
  const pick = (slug) => setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true })
  const all = pieces()
  return (
    <section className="vault">
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />
      <div className="wrap vault-head">
        <h1>{copy.title}</h1>
        <div>
          <p>{copy.text}</p>
          <div className="vault-filter" role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={!chosen} onClick={() => pick(null)}>Everything</button>
            {categories().map((c) => <button key={c.slug} type="button" aria-pressed={chosen === c.slug} onClick={() => pick(c.slug)}>{c.name}</button>)}
          </div>
        </div>
      </div>
      {categories().filter((c) => !chosen || c.slug === chosen).map((c) => {
        const shown = all.filter((p) => p.category === c.slug)
        return (
          <section key={c.slug} aria-labelledby={`vault-${c.slug}`}>
            <header className="wrap"><h2 id={`vault-${c.slug}`}>{c.name}</h2><p>{c.text}</p></header>
            {!shown.length && <p className="wrap">New pieces will appear here soon.</p>}
            <ul className={shown.length === 3 ? 'is-three' : ''}>
              {shown.map((p) => (
                <li key={p.slug}>
                  <Link to={`/products/${p.slug}`} viewTransition style={{ background: roomOf(p.type)[0] }}>
                    <img src={pictureOf(p)} alt={p.image ? p.imageAlt || p.name : ''} width="1200" height="1200" loading="lazy" />
                    <span><strong>{p.name}</strong><span>{p.summary}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </section>
  )
}

const REST = 0.3
const OUT = 3.4
const soft = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }

function View({ piece }) {
  const model = modelOf(piece.type)
  const silk = model === 'silk'
  const list = silk ? CLOTHS : METALS
  const [colour, setColour] = useState(silk ? wornBy(piece.type) : METALS[0])
  const stage = useRef(null)
  // The ring runs down the cloth, leaving the new colour behind it, then comes back in from the top.
  const change = useRef({ from: colour, to: colour, start: -1e9 })
  const pick = (next) => {
    change.current = { from: colour, to: next, start: performance.now() }
    setColour(next)
    stage.current?.progress(0)
  }
  const poses = (_, narrow) => {
    const size = STAND[model].s * (narrow ? 0.63 : 1.08)
    const pose = { x: 0, y: STAND[model].y * size + (narrow ? (silk ? 0.5 : 0.85) : 0), s: size }
    if (!silk) return { room: roomOf(piece.type), [model]: { ...pose, metal: colour.color } }
    const { from, to, start } = change.current
    const age = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 9 : (performance.now() - start) / 1000
    const leaving = age < 1.15
    return {
      room: to.room,
      silk: {
        ...pose, above: piece.type, below: piece.type, aboveColor: to.color, belowColor: leaving ? from.color : to.color,
        ring: leaving ? REST - soft(age / 1.15) * (REST + OUT) : OUT - soft((age - 1.15) / 1.3) * (OUT - REST), free: soft(age - 2.2),
      },
    }
  }
  const all = pieces()
  const next = all[(all.indexOf(all.find((p) => p.slug === piece.slug)) + 1) % all.length]
  const details = (piece.details ?? []).filter((d) => d.value)
  return (
    <article className="piece film">
      <title>{`${piece.name} | SAZAH`}</title>
      <meta name="description" content={piece.summary} />
      {piece.image ? <img className="piece-photo" src={piece.image} alt={piece.imageAlt || piece.name} />
        : <Stage models={[model]} poses={poses} rootSelector=".piece" picture={pictureOf(piece)} onReady={(s) => { stage.current = s }} />}
      <div className="piece-words">
        <p>{categoryOf(piece)?.name}</p>
        <h1>{piece.name}</h1>
        <p>{piece.description || piece.summary}</p>
        {details.length > 0 && <dl>{details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
        <Key href={whatsapp(`${site.settings.chat.product} *${piece.name}*${piece.image ? '' : ` in ${colour.name}`}.`)}>{site.productPage.button}</Key>
      </div>
      {!piece.image && (
        <fieldset className="piece-colours">
          <legend>{silk ? 'Colour' : 'Finish'}: <b>{colour.name}</b></legend>
          {list.map((c) => (
            <label key={c.name}>
              <input type="radio" name="colour" checked={c.name === colour.name} onChange={() => pick(c)} />
              <i style={{ background: c.color }} /><span>{c.name}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="piece-next">
        {!piece.image && <p>{silk ? 'Move up and down to run the ring along the cloth. Drag to turn it.' : 'Drag to turn it.'} {site.productPage.drawn}</p>}
        <Go to={`/products/${next.slug}`}>Next: {next.name}</Go>
      </div>
    </article>
  )
}

export function Piece() {
  const { slug } = useParams()
  const piece = pieces().find((p) => p.slug === slug)
  return piece ? <View key={slug} piece={piece} /> : <Navigate to="/products" replace />
}
