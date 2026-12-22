import { useState } from 'react'
import { Plus } from 'lucide-react'
import { sourceOf, readVisit } from '../content/sources.js'
import { Card, Copy, DeleteButton, Field, Group, Heading, In, Mover, SaveBar, Select, Switch, moved, useLoad, useSections } from './parts.jsx'

const blank = { label: '', color: '#c6a66b', on: true, inForm: false, utm: '', clicks: '', referrers: '', rest: false, fallback: false }

export default function Sources() {
  const form = useSections('sources')
  const counts = useLoad('leads/counts').data
  const items = form.get('sources.items')
  const set = (next) => form.put('sources.items', next)
  /** Only one source can be the one used when nothing else matches. */
  const only = (key, i, on) => set(items.map((s, n) => ({ ...s, [key]: n === i ? on : on ? false : s[key] })))

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Lead management" title="Lead sources" text="Every lead and visit is tagged with where it came from, using these rules. Sources marked “Show in form” are the choices in “How did you find us?”.">
        <button type="button" className="button" onClick={() => set([{ ...blank }, ...items])}><Plus size={17} aria-hidden="true" />Add source</button>
      </Heading>
      <p className="a-note"><strong>How matching works.</strong> First the link’s <code>utm_source</code>, then ad click IDs such as <code>gclid</code>, then the website the visitor came from, then the source for other websites, then the one for direct visits. The first match from the top wins.</p>
      <div className="a-two is-wide-first">
        <section className="a-card" aria-label="Sources">
          <header><h2>Sources ({items.length})</h2></header>
          {items.map((s, i) => {
            const path = `sources.items.${i}`
            return (
              <div className="a-source" key={i}>
                <Group path={path} form={form} start={!s.label} title={<><i style={{ background: s.color }} />{s.label || 'New source'}{!s.on && ' (off)'}</>}
                  note={<span className="a-tags">{s.rest && <em className="a-tag">Other websites</em>}{s.fallback && <em className="a-tag">Direct visits</em>}{s.inForm && <em className="a-tag is-soft">In form</em>}<small>{counts?.sources.find((c) => c.name === s.label)?.total ?? 0} leads</small></span>}>
                  <div className="a-stack">
                    <div className="a-pair"><In form={form} path={`${path}.label`} label="Name" maxLength={60} hint="Renaming does not change leads already saved." /><In form={form} path={`${path}.color`} label="Colour" type="color" /></div>
                    <In form={form} path={`${path}.utm`} label="utm_source values" hint="Separate with commas, such as instagram, ig." />
                    <div className="a-pair"><In form={form} path={`${path}.referrers`} label="Websites" hint="Such as instagram.com. End with a dot to match every country, such as google." /><In form={form} path={`${path}.clicks`} label="Ad click IDs" hint="Such as gclid." /></div>
                    <Switch form={form} path={`${path}.on`} label="On" hint="Off keeps it in the list but stops matching it." />
                    <Switch form={form} path={`${path}.inForm`} label="Show in form" hint="Offer it under “How did you find us?”, if that question is on." />
                    <Switch form={form} path={`${path}.rest`} label="Use for any other website" onChange={(on) => only('rest', i, on)} />
                    <Switch form={form} path={`${path}.fallback`} label="Use for direct visits" onChange={(on) => only('fallback', i, on)} />
                    <DeleteButton what={s.label || 'this source'} onDelete={() => set(items.filter((_, n) => n !== i))} />
                  </div>
                </Group>
                <Mover name={s.label} index={i} count={items.length} onMove={(from, to) => set(moved(items, from, to))} />
              </div>
            )
          })}
        </section>
        <div className="a-grid"><Tester sources={items} /><Builder sources={items} /></div>
      </div>
      <SaveBar form={form} />
    </form>
  )
}

function Tester({ sources }) {
  const [url, setUrl] = useState('https://sazah.in/?utm_source=instagram')
  const [from, setFrom] = useState('')
  return (
    <Card title="Try a visit" text="See which source a visit would be tagged with.">
      <div className="a-stack">
        <Field label="Page address they open" value={url} onChange={(e) => setUrl(e.target.value)} />
        <Field label="Website they come from" placeholder="https://www.google.com/" value={from} onChange={(e) => setFrom(e.target.value)} />
        <p className="a-answer" role="status">Tagged as <strong>{sourceOf(readVisit(url, from), sources)}</strong></p>
      </div>
    </Card>
  )
}

const tidy = (text) => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function Builder({ sources }) {
  const products = useLoad('products').data ?? []
  const options = sources.filter((s) => s.on && s.utm).map((s) => [s.utm.split(',')[0].trim(), s.label])
  const [v, setV] = useState({ page: '/', source: 'instagram', medium: 'social', campaign: '' })
  const bind = (key) => ({ value: v[key], onChange: (e) => setV({ ...v, [key]: e.target.value }) })
  const query = new URLSearchParams(Object.entries({ utm_source: v.source, utm_medium: v.medium, utm_campaign: tidy(v.campaign) }).filter(([, x]) => x))
  const link = `${location.origin}${v.page}?${query}`
  return (
    <Card title="Campaign link builder" text="Make trackable links for ads, social bios and WhatsApp broadcasts.">
      <div className="a-stack">
        <Select label="Page" {...bind('page')} options={[['/', 'Home'], ['/products', 'Products'], ['/about', 'About'], ['/contact', 'Contact'], ...products.filter((p) => p.published).map((p) => [`/products/${p.slug}`, p.name])]} />
        <div className="a-pair">
          <Select label="Source" {...bind('source')} options={options} />
          <Select label="Kind" {...bind('medium')} options={[['social', 'Social post or bio'], ['cpc', 'Paid ad'], ['message', 'WhatsApp or SMS'], ['email', 'Email'], ['print', 'Print']]} />
        </div>
        <Field label="Campaign" placeholder="eid-offer" maxLength={60} {...bind('campaign')} />
        <div className="a-link-box"><code>{link}</code><Copy text={link} /></div>
        <p className="a-hint">This link will be tagged as “{sourceOf(readVisit(link, ''), sources)}”.</p>
      </div>
    </Card>
  )
}
