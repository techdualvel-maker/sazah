import { useSearchParams } from 'react-router'
import ProductDialog from '../components/ProductDialog.jsx'
import ProductImage from '../components/ProductImage.jsx'
import ProductStatus from '../components/ProductStatus.jsx'
import { site } from '../content/live.js'
import { useProducts } from '../content/useProducts.js'

const rank = (category, product) => {
  const at = category.types.indexOf(product.type)
  return at < 0 ? category.types.length : at
}

export default function Products() {
  const copy = site.products
  const { categories } = copy
  const { items, status, retry } = useProducts()
  const [params, setParams] = useSearchParams()

  const chosen = categories.find((c) => c.slug === params.get('category')) ?? null
  const groups = categories
    .filter((c) => !chosen || c === chosen)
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
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />

      <section className="shelf-head wrap">
        <h1>{copy.title}</h1>
        <div>
          <p>{copy.text}</p>
          <div className="filters" role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={!chosen} onClick={() => update('category', null)}>All</button>
            {categories.map((c) => (
              <button key={c.slug} type="button" aria-pressed={c === chosen} onClick={() => update('category', c.slug)}>{c.name}</button>
            ))}
          </div>
        </div>
      </section>

      {status === 'ready' ? (
        <div className="shelf wrap" key={chosen?.slug ?? 'all'}>
          {groups.map((g) => (
            <section key={g.slug} className="shelf-group" aria-labelledby={`group-${g.slug}`}>
              <header>
                <h2 id={`group-${g.slug}`}>{g.name}</h2>
                <p>{g.text}</p>
              </header>
              <ul>
                {g.pieces.map((p) => (
                  <li key={p.slug}>
                    <button type="button" aria-haspopup="dialog" onClick={() => update('piece', p.slug)}>
                      <ProductImage product={p} />
                      <span className="shelf-text">
                        <strong>{p.name}</strong>
                        {!p.name.includes(p.type) && <span>{p.type}</span>}
                        <span className="shelf-summary">{p.summary}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {!g.pieces.length && <p>New pieces will appear here soon.</p>}
            </section>
          ))}
        </div>
      ) : <div className="wrap"><ProductStatus status={status} retry={retry} /></div>}

      <ProductDialog product={current} categoryName={categories.find((c) => c.slug === current?.category)?.name}
        onClose={() => update('piece', null)} onStep={step} />
    </>
  )
}
