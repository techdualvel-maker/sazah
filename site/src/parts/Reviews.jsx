import { site } from '../../../src/content/live.js'

const Stars = ({ count }) => (
  <span className="stars" role="img" aria-label={`${count} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <svg key={n} className={n > count ? 'is-off' : undefined} width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c1 6 4 9 10 10-6 1-9 4-10 10C9 14 6 11 0 10c6-1 9-4 10-10z" /></svg>
    ))}
  </span>
)

/** Reviews copied from Google by SAZAH. The section stays away until there is one to show. */
export default function Reviews() {
  const { outOf, reviewCount, readReviews, writeReview } = site.labels
  const { title, rating, count, readUrl, writeUrl, items } = site.reviews
  if (!items.some((r) => r.show)) return null
  return (
    <section className="reviews wrap" aria-labelledby="reviews-title">
      <header>
        <h2 id="reviews-title">{title}</h2>
        <div>
          {(rating || count) && <p>{rating && <><strong>{rating}</strong> {outOf}</>}{rating && count && ', '}{count && reviewCount.replace('{count}', count)}</p>}
          {readUrl && <a href={readUrl} target="_blank" rel="noreferrer">{readReviews}</a>}
          {writeUrl && <a href={writeUrl} target="_blank" rel="noreferrer">{writeReview}</a>}
        </div>
      </header>
      <ul>
        {items.filter((r) => r.show).map((r, i) => (
          <li key={i}>
            <figure>
              <Stars count={r.rating} />
              <blockquote>{r.text}</blockquote>
              <figcaption><strong>{r.name}</strong>{r.detail && <span>{r.detail}</span>}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
