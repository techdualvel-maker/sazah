import { useState } from 'react'
import { useSearchParams } from 'react-router'
import ProductDialog from '../components/ProductDialog.jsx'
import ProductImage from '../components/ProductImage.jsx'
import ProductStatus from '../components/ProductStatus.jsx'
import { products as copy } from '../content/site.js'
import { useProducts } from '../content/useProducts.js'

const ALL = 'All'

export default function Products() {
  const { items, status, retry } = useProducts()
  const [category, setCategory] = useState(ALL)
  const [params, setParams] = useSearchParams()

  const categories = [ALL, ...new Set(items.map((p) => p.category).filter(Boolean))]
  const shown = category === ALL ? items : items.filter((p) => p.category === category)
  const current = items.find((p) => p.slug === params.get('piece')) ?? null

  const show = (slug) => setParams(slug ? { piece: slug } : {}, { replace: true, preventScrollReset: true })
  const step = (by) => {
    const set = shown.includes(current) ? shown : items
    show(set[(set.indexOf(current) + by + set.length) % set.length].slug)
  }

  return (
    <>
      <title>Products | SAZAH</title>
      <meta name="description" content={copy.meta} />

      <section className="shelf-head wrap">
        <h1>{copy.title}</h1>
        <div>
          <p>{copy.text}</p>
          {categories.length > 2 && (
            <div className="filters" role="group" aria-label="Filter by category">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="shelf wrap" aria-label="Products">
        {status === 'ready' ? (
          <ul key={category}>
            {shown.map((p, i) => (
              <li key={p.slug}>
                <button type="button" aria-haspopup="dialog" onClick={() => show(p.slug)}>
                  <ProductImage product={p} eager={i < 2} />
                  <span className="shelf-text">
                    <strong>{p.name}</strong>
                    <span>{p.category}</span>
                    <span className="shelf-summary">{p.summary}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : <ProductStatus status={status} retry={retry} />}
        {status === 'ready' && !items.length && <p className="product-status">The first pieces will appear here soon.</p>}
      </section>

      <ProductDialog product={current} onClose={() => show(null)} onStep={step} />
    </>
  )
}
