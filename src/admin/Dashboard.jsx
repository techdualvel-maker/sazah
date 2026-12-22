import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDownRight, ArrowUpRight, Inbox, Minus, RefreshCw } from 'lucide-react'
import { FORMS } from '../content/settings.js'
import { Devices, PerDay, Ranked } from './charts.jsx'
import { Stage } from './Leads.jsx'
import { Card, Empty, Heading, Loading, Tabs, day, useLoad } from './parts.jsx'

const RANGES = [7, 30, 90]

function Tile({ label, now, before, range, suffix = '', first, hint }) {
  // Without an earlier period there is nothing to compare with, so no percentage is made up.
  const change = before ? Math.round(((now - before) / before) * 100) : null
  const Icon = !change ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <li className={`a-tile${first ? ' is-first' : ''}`}>
      <span>{label}</span>
      <strong>{suffix ? now.toFixed(1) : now.toLocaleString('en-IN')}{suffix}</strong>
      <small><Icon size={15} aria-hidden="true" />{change === null ? `Nothing in the ${range} days before` : <><b>{change > 0 && '+'}{change}%</b> vs the {range} days before</>}</small>
      {hint && <small>{hint}</small>}
    </li>
  )
}

const named = (rows, fallback) => rows.map((r) => ({ ...r, label: r.label || fallback }))
const formName = (id) => FORMS.find((f) => f.id === id)?.name ?? id

export default function Dashboard() {
  const [range, setRange] = useState(30)
  const [measure, setMeasure] = useState('views')
  const { data: fresh, error, reload } = useLoad(`analytics?days=${range}&offset=${-new Date().getTimezoneOffset()}`)
  const { data: todo } = useLoad('overview')
  const [kept, setKept] = useState(null) // the last figures stay, faded, while new ones load
  useEffect(() => { if (fresh) setKept({ ...fresh, range }) }, [fresh]) // eslint-disable-line react-hooks/exhaustive-deps
  const data = fresh ?? kept
  const t = data?.totals
  const rate = (leads, visitors) => (visitors ? (leads / visitors) * 100 : 0)

  return (
    <>
      <Heading eyebrow="Overview" title="Dashboard" text="Visits to the website and the leads its forms bring in. Visits are anonymous and leave out signed-in administrators.">
        <div className="a-segments" role="group" aria-label="Period">
          {RANGES.map((n) => <button key={n} type="button" aria-pressed={range === n} onClick={() => setRange(n)}>{n} days</button>)}
        </div>
        <button type="button" className="button is-outline" onClick={reload}><RefreshCw size={17} aria-hidden="true" />Refresh</button>
      </Heading>
      {error && <Loading error={error} reload={reload} />}
      {!data ? !error && <Loading /> : (
        <div className={`a-grid${fresh ? '' : ' is-loading'}`} aria-busy={!fresh}>
          <ul className="a-tiles">
            <Tile label="Leads" now={t.leads} before={t.leads_before} range={range} first />
            <Tile label="Page views" now={t.views} before={t.views_before} range={range} />
            <Tile label="Visitors" now={t.visitors} before={t.visitors_before} range={range} hint="Counted once a day each" />
            <Tile label="Visitors who enquire" now={rate(t.leads, t.visitors)} before={rate(t.leads_before, t.visitors_before)} range={range} suffix="%" />
          </ul>
          <div className="a-two is-wide-first">
            <Card title={measure === 'views' ? 'Page views per day' : 'Leads per day'} text={`Last ${range} days`}
              action={<Tabs label="Show" tabs={[{ id: 'views', name: 'Page views' }, { id: 'leads', name: 'Leads' }]} value={measure} onChange={setMeasure} />}>
              <PerDay rows={data.daily} measure={measure} unit={measure === 'views' ? 'Page views' : 'Leads'} />
            </Card>
            <Card title="Leads by source" text="Where people who enquired came from"><Ranked rows={named(data.leadSources, 'Not known')} empty="No leads in this period." /></Card>
          </div>
          <div className="a-three">
            <Card title="Top pages" text="By page views"><Ranked rows={data.pages} empty="No page views in this period." code /></Card>
            <Card title="Traffic by source" text="Page views by how the visitor arrived"><Ranked rows={named(data.sources, 'Not known')} empty="No page views in this period." /></Card>
            <Card title="Devices" text="Share of page views"><Devices rows={data.devices} /></Card>
          </div>
          <div className="a-two is-wide-last">
            <div className="a-grid">
              <Card title="Leads by form" text="Which form they used"><Ranked rows={data.forms.map((f) => ({ ...f, label: formName(f.label) }))} empty="No leads in this period." /></Card>
              {todo && <ToDo data={todo} />}
            </div>
            <Card title="Recent leads" action={<Link className="a-link" to="/admin/leads">View all</Link>} flush>
              {data.recent.length ? (
                <ul className="a-rows">
                  {data.recent.map((l) => (
                    <li key={l.id}><Link className="a-row" to={`/admin/leads?open=${l.id}`}>
                      <div><span className="a-strong">{l.name}</span><small>{[l.product, l.source].filter(Boolean).join(', ') || formName(l.form)}</small></div>
                      <Stage value={l.status} /><small>{day(l.createdAt)}</small>
                    </Link></li>
                  ))}
                </ul>
              ) : <Empty icon={Inbox} title="No leads yet">They appear here as soon as someone sends a form.</Empty>}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}

function ToDo({ data }) {
  const todo = [
    !data.hasContact && ['Add your contact details', '/admin/settings'],
    data.withoutPhoto > 0 && [`Add photos to ${data.withoutPhoto} ${data.withoutPhoto === 1 ? 'product' : 'products'}`, '/admin/products'],
    data.productDrafts > 0 && [`Publish ${data.productDrafts} product ${data.productDrafts === 1 ? 'draft' : 'drafts'}`, '/admin/products'],
    ...data.draftPages.map((p) => [`Finish the ${p.title} page`, `/admin/pages/support/${p.id}`]),
  ].filter(Boolean)
  if (!todo.length) return null
  return (
    <Card title="Still to do" flush>
      <ul className="a-rows">{todo.map(([title, to]) => <li key={title}><Link className="a-row" to={to}>{title}</Link></li>)}</ul>
    </Card>
  )
}
