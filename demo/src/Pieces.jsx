import { useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import Enquire from '../../site/src/parts/Enquire.jsx'
import { lookOf, STAND } from './models.js'
import { categories, categoryOf, pictureOf, pieces, usePicture } from './pieces.js'
import { Go, Key } from './Shell.jsx'
import Stage from './Stage.jsx'

function Tile({ piece: p }) {
  const [ref, src] = usePicture(p)
  return (
    <li>
      <Link to={`/products/${p.slug}`} viewTransition style={{ background: lookOf(p).room()[0] }}>
        <img ref={ref} src={src} alt={p.image ? p.imageAlt || p.name : ''} width="1200" height="1200" loading="lazy" />
        <span><strong>{p.name}</strong><span>{p.summary}</span></span>
      </Link>
    </li>
  )
}

export function Vault() {
  const copy = site.products
  const [params, setParams] = useSearchParams()
  const chosen = params.get('category')
  const pick = (slug) => setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true })
  const all = pieces()
  if (params.get('piece')) return <Navigate to={`/products/${params.get('piece')}`} replace /> // older links
  return (
    <section className="vault">
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />
      <div className="wrap vault-head">
        <h1>{copy.title}</h1>
        <div>
          <p>{copy.text}</p>
          <div className="vault-filter" role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={!chosen} onClick={() => pick(null)}>{site.labels.everything}</button>
            {categories().map((c) => <button key={c.slug} type="button" aria-pressed={chosen === c.slug} onClick={() => pick(c.slug)}>{c.name}</button>)}
          </div>
        </div>
      </div>
      {categories().filter((c) => !chosen || c.slug === chosen).map((c) => {
        const shown = all.filter((p) => p.category === c.slug)
        return (
          <section key={c.slug} aria-labelledby={`vault-${c.slug}`}>
            <header className="wrap"><h2 id={`vault-${c.slug}`}>{c.name}</h2><p>{c.text}</p></header>
            {!shown.length && site.labels.soon && <p className="wrap">{site.labels.soon}</p>}
            <ul className={shown.length === 3 ? 'is-three' : ''}>
              {shown.map((p) => <Tile key={p.slug} piece={p} />)}
            </ul>
          </section>
        )
      })}
    </section>
  )
}

const REST = 0.3

function View({ piece }) {
  const { model, fabric, silk, colours, chosen, start, room, photo } = lookOf(piece)
  const say = site.labels
  const [colour, setColour] = useState(start)
  const stage = useRef(null)
  // The ring stays where it is and the new colour spreads out of it, up and down the cloth.
  const change = useRef({ from: colour, to: colour, start: -1e9 })
  const pick = (next) => {
    change.current = { from: colour, to: next, start: performance.now() }
    setColour(next)
    stage.current?.progress(0)
  }
  const poses = (_, narrow) => {
    const size = STAND[model].s * (narrow ? 0.54 : 0.82) * (site.look.size / 100)
    const pose = { x: 0, y: STAND[model].y * size + (narrow ? (silk ? 0.5 : 0.66) : 0), s: size }
    if (!silk) return { room: room(colour), [model]: { ...pose, metal: colour.color } }
    const { from, to, start: began } = change.current
    const age = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 9 : (performance.now() - began) / 1000
    return {
      room: room(to),
      silk: {
        ...pose, above: fabric, below: fabric, aboveColor: to.color, belowColor: to.color, ring: REST,
        fromColor: from.color, dye: age < 1.8 ? 0.2 + 7 * (age / 1.8) ** 1.6 : 99,
      },
    }
  }
  const all = pieces()
  const next = all[(all.findIndex((p) => p.slug === piece.slug) + 1) % all.length]
  const details = (piece.details ?? []).filter((d) => d.value)
  // A photograph shows one colour, so a choice appears beside it only when SAZAH has listed this product's colours.
  const choice = colours.length > 0 && (!photo || chosen)
  return (
    <article className="piece film">
      <title>{`${piece.name} | ${site.settings.siteName}`}</title>
      <meta name="description" content={piece.summary} />
      {photo ? <img className="piece-photo" src={piece.image} alt={piece.imageAlt || piece.name} />
        : <Stage models={[model]} poses={poses} rootSelector=".piece" picture={pictureOf(piece)} onReady={(s) => { stage.current = s }} />}
      <div className="piece-words">
        <p>{categoryOf(piece)?.name}</p>
        <h1>{piece.name}</h1>
        <p>{piece.description || piece.summary}</p>
        {details.length > 0 && <dl>{details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
        {site.productPage.action === 'form'
          ? <Enquire piece={piece} className="key" note={choice ? `${silk ? say.colour : say.finish}: ${colour.name}` : ''} />
          : <Key href={whatsapp(`${site.settings.chat.product} *${piece.name}*${choice ? ` ${say.in} ${colour.name}` : ''}.`)}>{site.productPage.button}</Key>}
      </div>
      {choice && (
        <fieldset className={`piece-colours${colours.length > 12 ? ' is-many' : ''}`}>
          <legend>{silk ? say.colour : say.finish}: <b>{colour.name}</b></legend>
          {colours.map((c) => (
            <label key={c.id}>
              <input type="radio" name="colour" checked={c.id === colour.id} onChange={() => pick(c)} />
              <i style={{ background: c.color }} /><span>{c.name}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="piece-next">
        {!photo && <p>{silk ? say.hintSilk : say.hintTurn} {site.productPage.drawn}</p>}
        <Go to={`/products/${next.slug}`}>{say.next} {next.name}</Go>
      </div>
    </article>
  )
}

export function Piece() {
  const { slug } = useParams()
  const piece = pieces().find((p) => p.slug === slug)
  return piece ? <View key={slug} piece={piece} /> : <Navigate to="/products" replace />
}
