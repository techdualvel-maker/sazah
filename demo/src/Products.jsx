import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { site } from '../../src/content/live.js'
import { useProducts } from '../../src/content/useProducts.js'
import { Button, PieceImage, Status } from './parts.jsx'

const rank = (category, product) => (category.types.indexOf(product.type) + 1) || 99

function Piece({ product, categoryName, onClose, onStep }) {
  const ref = useRef(null)
  const open = Boolean(product)
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal()
    if (!open && ref.current.open) ref.current.close()
  }, [open])
  const details = (product?.details ?? []).filter((d) => d.value)
  return (
    <dialog className="piece" ref={ref} aria-labelledby="piece-name" onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1) }}>
      {product && (
        <div className="piece-in">
          <PieceImage key={product.slug} product={product} eager />
          <div className="piece-info">
            <button className="piece-close" type="button" onClick={() => ref.current.close()}>Close</button>
            <p>{categoryName}</p>
            <h2 id="piece-name">{product.name}</h2>
            <p>{product.description || product.summary}</p>
            {details.length > 0 && <dl>{details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}</dl>}
            <Button to={`/contact?piece=${product.slug}`}>Enquire about this piece</Button>
            <div className="piece-steps">
              <button type="button" onClick={() => onStep(-1)}>Previous</button>
              <button type="button" onClick={() => onStep(1)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

export default function Products() {
  const copy = site.products
  const { categories } = copy
  const { items, status, retry } = useProducts()
  const [params, setParams] = useSearchParams()
  const chosen = categories.find((c) => c.slug === params.get('category')) ?? null
  const groups = categories.filter((c) => !chosen || c === chosen)
    .map((c) => ({ ...c, pieces: items.filter((p) => p.category === c.slug).sort((a, b) => rank(c, a) - rank(c, b)) }))
  const shown = groups.flatMap((g) => g.pieces)
  const current = items.find((p) => p.slug === params.get('piece')) ?? null

  const update = (key, value) => setParams((before) => {
    const next = new URLSearchParams(before)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true, preventScrollReset: true })
  const step = (by) => {
    const set = shown.includes(current) ? shown : items
    update('piece', set[(set.indexOf(current) + by + set.length) % set.length].slug)
  }

  return (
    <>
      <title>{`${copy.pageTitle} (demo)`}</title>
      <section className="shelf-open wrap">
        <h1>{copy.title}</h1>
        <p>{copy.text}</p>
        <div className="filters" role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={!chosen} onClick={() => update('category', null)}><span>All</span></button>
          {categories.map((c) => <button key={c.slug} type="button" aria-pressed={c === chosen} onClick={() => update('category', c.slug)}><span>{c.name}</span></button>)}
        </div>
      </section>
      {status !== 'ready' ? <div className="wrap"><Status status={status} retry={retry} /></div> : groups.map((g) => (
        <section key={g.slug} className="shelf wrap" aria-labelledby={`g-${g.slug}`}>
          <header><h2 id={`g-${g.slug}`}>{g.name}</h2><p>{g.text}</p></header>
          <ul className={`shelf-${g.pieces.length % 2 ? 'odd' : 'even'}`}>
            {g.pieces.map((p) => (
              <li key={p.slug}>
                <button type="button" aria-haspopup="dialog" onClick={() => update('piece', p.slug)}>
                  <span className="shelf-image"><PieceImage product={p} /></span>
                  <strong>{p.name}</strong><span>{p.summary}</span>
                </button>
              </li>
            ))}
          </ul>
          {!g.pieces.length && <p>New pieces will appear here soon.</p>}
        </section>
      ))}
      <Piece product={current} categoryName={categories.find((c) => c.slug === current?.category)?.name} onClose={() => update('piece', null)} onStep={step} />
    </>
  )
}
