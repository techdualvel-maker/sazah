import { Link, Navigate, useSearchParams } from 'react-router'
import { site } from '../../../src/content/live.js'
import { categories, inCategory } from '../pieces.js'
import Hung from '../parts/Hung.jsx'

export default function Collection() {
  const copy = site.products
  const [params, setParams] = useSearchParams()
  const all = categories()
  const chosen = all.find((c) => c.slug === params.get('category')) ?? null
  if (params.get('piece')) return <Navigate to={`/products/${params.get('piece')}`} replace /> // links from the admin and the first design
  const pick = (slug) => setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />
      <section className="page-head wrap">
        <h1>{copy.title}</h1>
        <div>
          <p>{copy.text}</p>
          <div className="filters" role="group" aria-label="Show">
            <button type="button" aria-pressed={!chosen} onClick={() => pick(null)}>Everything</button>
            {all.map((c) => <button key={c.slug} type="button" aria-pressed={c === chosen} onClick={() => pick(c.slug)}>{c.name}</button>)}
          </div>
        </div>
      </section>
      <div className="shelf-box">
        <div className="shelf" key={chosen?.slug ?? 'all'}>
          {(chosen ? [chosen] : all).map((c) => {
            const shown = inCategory(c)
            return (
              <section key={c.slug} aria-labelledby={`shelf-${c.slug}`}>
                <header>
                  <h2 id={`shelf-${c.slug}`}>{c.name}</h2>
                  <p>{c.text}</p>
                  {!shown.length && <p>New pieces will appear here soon.</p>}
                </header>
                {shown.map((p) => (
                  <Link key={p.slug} className="shelf-piece" to={`/products/${p.slug}`} viewTransition>
                    <Hung piece={p} />
                    <strong>{p.name}</strong>
                    <span>{p.summary}</span>
                  </Link>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
