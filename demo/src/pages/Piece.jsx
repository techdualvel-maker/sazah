import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { site } from '../../../src/content/live.js'
import { FABRICS } from '../cloth.js'
import { categories, inCategory, pictureOf, pieces, WALLS } from '../pieces.js'
import { Button } from '../Shell.jsx'
import { Colours } from '../parts/Choices.jsx'
import Hung from '../parts/Hung.jsx'
import LiveCloth from '../parts/LiveCloth.jsx'

const place = (w, h) => {
  const length = Math.min(h * 0.74, w * 1.02)
  return { x: w * 0.5, y: h * 0.12 - 5, width: length * 0.6, length }
}

function Moving({ piece, tone }) {
  return (
    <div className={`piece-view is-live on-${WALLS[tone]}`}>
      <div className="hung-rail" aria-hidden="true" />
      <LiveCloth fabric={piece.type} tone={tone} place={place} fallback={pictureOf({ type: piece.type, tone })} />
    </div>
  )
}

function View({ piece }) {
  const category = categories().find((c) => c.slug === piece.category)
  const picture = pictureOf(piece)
  const live = !piece.image && Boolean(FABRICS[piece.type])
  const [tone, setTone] = useState(WALLS[piece.tone] ? piece.tone : 'ivory')
  const details = (piece.details ?? []).filter((d) => d.value)
  const others = [...(category ? inCategory(category) : []), ...pieces().filter((p) => p.category !== piece.category)]
    .filter((p) => p !== piece).slice(0, 4)

  return (
    <>
      <title>{`${piece.name} | SAZAH`}</title>
      <meta name="description" content={piece.summary} />
      <article className="piece">
        {live ? <Moving piece={piece} tone={tone} /> : (
          <div className={`piece-view on-${picture.wall}`}>
            <div className="hung-rail" aria-hidden="true" />
            <Hung piece={piece} eager />
          </div>
        )}
        <div className="piece-text">
          {category && <Link to={`/products?category=${category.slug}`} viewTransition>{category.name}</Link>}
          <h1>{piece.name}</h1>
          <p>{piece.description || piece.summary}</p>
          {details.length > 0 && <dl>{details.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
          {live && <Colours value={tone} onPick={setTone} />}
          {!piece.image && (
            <p className="piece-note">{live
              ? 'A moving illustration in SAZAH’s six colours. Ask us which colours this hijab comes in.'
              : 'An illustration. Photographs of the real piece will follow.'}</p>
          )}
          {(site.connected || site.contact.email) && <Button to={`/contact?piece=${piece.slug}`}>Enquire about this piece</Button>}
        </div>
      </article>
      {others.length > 0 && (
        <section className="more" aria-labelledby="more-title">
          <h2 id="more-title" className="wrap">Further Along the Rail</h2>
          <ul>
            {others.map((p) => (
              <li key={p.slug}><Link to={`/products/${p.slug}`} viewTransition><Hung piece={p} /><strong>{p.name}</strong></Link></li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export default function Piece() {
  const { slug } = useParams()
  const piece = pieces().find((p) => p.slug === slug)
  return piece ? <View key={slug} piece={piece} /> : <Navigate to="/products" replace />
}
