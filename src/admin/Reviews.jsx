import { Link } from 'react-router'
import { Plus, Star } from 'lucide-react'
import { Card, DeleteButton, Empty, Group, Heading, In, Mover, SaveBar, Select, Stars, Switch, moved, useSections } from './parts.jsx'

const blank = { name: '', detail: '', rating: 5, text: '', show: true }

export default function Reviews() {
  const form = useSections('reviews')
  const items = form.get('reviews.items')
  const set = (next) => form.put('reviews.items', next)
  const shown = items.filter((r) => r.show)
  const rating = form.get('reviews.rating')
  const count = form.get('reviews.count')

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Social proof" title="Google reviews" text="Copy your best Google reviews here. They appear in the “Google reviews” section of the Home and About pages once at least one is switched on.">
        <button type="button" className="button" disabled={items.length >= 100} onClick={() => set([{ ...blank }, ...items])}><Plus size={17} aria-hidden="true" />Add review</button>
      </Heading>
      <div className="a-two is-wide-first">
        <div className="a-grid">
          <Card title="Summary" text="Shown above the reviews. Anything left blank is not shown.">
            <div className="a-stack">
              <In form={form} path="reviews.title" label="Section heading" maxLength={120} />
              <div className="a-pair">
                <In form={form} path="reviews.rating" label="Average rating" placeholder="4.9" maxLength={4} inputMode="decimal" />
                <In form={form} path="reviews.count" label="Number of reviews" placeholder="48" maxLength={10} inputMode="numeric" />
              </div>
              <In form={form} path="reviews.readUrl" label="Link to read all reviews" placeholder="https://g.page/…" hint="Your Google Business Profile reviews link." />
              <In form={form} path="reviews.writeUrl" label="Link to write a review" placeholder="https://g.page/r/…/review" hint="In Google Business Profile: Ask for reviews, then copy the link." />
            </div>
          </Card>
          <section className="a-card" aria-label="Reviews">
            <header><div><h2>Reviews ({items.length})</h2><p>{shown.length} shown on the website. The order here is the order there.</p></div></header>
            {items.length ? (
              <div className="a-card-body a-grid">
                {items.map((r, i) => {
                  const path = `reviews.items.${i}`
                  return (
                    <div className="a-source" key={i}>
                      <Group path={path} form={form} start={!r.name}
                        title={<>{r.name || 'New review'}<Stars count={r.rating} size={14} /></>}
                        note={<span className="a-tags">{!r.show && <em className="a-tag is-soft">Hidden</em>}</span>}>
                        <div className="a-stack">
                          <div className="a-pair">
                            <In form={form} path={`${path}.name`} label="Name" maxLength={80} />
                            <In form={form} path={`${path}.detail`} label="Detail" placeholder="Bought a chiffon hijab, March 2026" maxLength={80} hint="Optional." />
                          </div>
                          <Select label="Stars" value={String(r.rating)} onChange={(e) => form.put(`${path}.rating`, Number(e.target.value))} options={[5, 4, 3, 2, 1].map((n) => [String(n), `${n} ${n === 1 ? 'star' : 'stars'}`])} />
                          <In form={form} path={`${path}.text`} label="Review" as="textarea" rows={4} maxLength={1500} hint="Copy it exactly as written on Google." />
                          <Switch form={form} path={`${path}.show`} label="Show on the website" />
                          <DeleteButton what={r.name || 'this review'} onDelete={() => set(items.filter((_, n) => n !== i))} />
                        </div>
                      </Group>
                      <Mover name={r.name || 'review'} index={i} count={items.length} onMove={(from, to) => set(moved(items, from, to))} />
                    </div>
                  )
                })}
              </div>
            ) : <Empty icon={Star} title="No reviews yet">Add one with the button above.</Empty>}
          </section>
        </div>
        <Card title="Preview" text="How the first three look on the website." className="is-sticky">
          <div className="a-review-preview">
            <h3>{form.get('reviews.title')}</h3>
            {(rating || count) && <p className="a-hint">{rating && <><strong>{rating}</strong> out of 5</>}{rating && count && ', '}{count && `from ${count} Google reviews`}</p>}
            {shown.length ? shown.slice(0, 3).map((r, i) => (
              <figure key={i}>
                <Stars count={r.rating} />
                <blockquote>{r.text || 'The review text appears here.'}</blockquote>
                <figcaption><strong>{r.name || 'Name'}</strong>{r.detail && <small>{r.detail}</small>}</figcaption>
              </figure>
            )) : <p className="a-none">The section stays hidden until a review is switched on.</p>}
            <p className="a-hint">Move or hide the section under <Link className="a-link" to="/admin/pages/home">Pages, Home</Link> and <Link className="a-link" to="/admin/pages/about">About</Link>.</p>
          </div>
        </Card>
      </div>
      <SaveBar form={form} />
    </form>
  )
}
