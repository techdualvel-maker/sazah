import { useDeferredValue, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Download, Inbox, Mail, MessageCircle, Phone, RefreshCw } from 'lucide-react'
import { FORMS, STATUSES } from '../content/settings.js'
import { api } from './api.js'
import { DeleteButton, Dialog, Empty, Field, Heading, Loading, SaveBar, Select, download, useForm, useLoad, when } from './parts.jsx'

const stageName = Object.fromEntries(STATUSES)
const formName = (id) => FORMS.find((f) => f.id === id)?.name ?? id
export const Stage = ({ value }) => <em className={`a-tag is-${value}`}>{stageName[value] ?? value}</em>

const call = (phone) => `tel:${phone.replace(/[^+\d]/g, '')}`
const chat = (lead) => {
  const digits = lead.phone.replace(/\D/g, '')
  const number = digits.length === 10 ? `91${digits}` : digits // ten digits on their own are an Indian number
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hello ${lead.name}, thank you for writing to SAZAH${lead.product ? ` about ${lead.product}` : ''}.`)}`
}
const mail = (lead) => `mailto:${encodeURIComponent(lead.email).replace('%40', '@')}?subject=${encodeURIComponent(lead.product ? `Your enquiry about ${lead.product}` : 'Your message to SAZAH')}`

const COLUMNS = [['createdAt', 'Submitted'], ['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['product', 'Product'], ['message', 'Requirement'], ['status', 'Stage'], ['source', 'Source'], ['campaign', 'Campaign'], ['heard', 'Found us through'], ['form', 'Form'], ['landing', 'First page'], ['notes', 'Notes']]
/** Quoted for spreadsheets. Text that a spreadsheet would run as a formula is marked as plain text. */
const cell = (value) => `"${String(value ?? '').replace(/^([=@\t\r]|[+-](?![\d\s()-]+$))/, "'$1").replaceAll('"', '""')}"`
const shape = { createdAt: when, status: (v) => stageName[v] ?? v, form: formName }

export default function Leads({ onSeen }) {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const q = useDeferredValue(search.trim())
  const ask = (key) => params.get(key) ?? ''
  const filters = { q, status: ask('status'), source: ask('source'), form: ask('form'), days: ask('days') }
  const page = Math.max(1, Number(ask('page')) || 1)
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString()
  const { data: fresh, error, reload } = useLoad(`leads?${query}&page=${page}`)
  const [kept, setKept] = useState(null)
  useEffect(() => { if (fresh) setKept(fresh) }, [fresh])
  const data = fresh ?? kept
  const [chosen, setChosen] = useState([])
  const [problem, setProblem] = useState('')
  const open = data?.items.find((l) => String(l.id) === ask('open'))

  const change = (changes) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries({ page: '', ...changes })) value ? next.set(key, value) : next.delete(key)
    setChosen([])
    setParams(next, { replace: true })
  }
  async function save() {
    setProblem('')
    try {
      const { items } = await api('GET', `leads?${query}&all=1`)
      const rows = items.map((lead) => COLUMNS.map(([key]) => cell(shape[key] ? shape[key](lead[key]) : lead[key])).join(','))
      download(`sazah-leads-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${COLUMNS.map(([, label]) => cell(label)).join(',')}\n${rows.join('\n')}`, 'text/csv')
    } catch (e) { setProblem(e.message) }
  }
  const tick = (id, on) => setChosen((now) => (on ? [...now, id] : now.filter((x) => x !== id)))
  const all = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0
  const filtered = Object.values(filters).some(Boolean)

  return (
    <>
      <Heading eyebrow="Lead management" title="Leads" text="Everything sent through the website’s forms. Open a lead to reply, set its stage or add notes.">
        <button type="button" className="button is-outline" onClick={reload}><RefreshCw size={17} aria-hidden="true" />Refresh</button>
        <button type="button" className="button" onClick={save} disabled={!data?.total}><Download size={17} aria-hidden="true" />Export CSV</button>
      </Heading>
      {problem && <p className="a-alert" role="alert">{problem}</p>}
      {data && (
        <div className="a-stages" role="group" aria-label="Stage">
          {[['', 'All leads', all], ...STATUSES.map(([id, label]) => [id, label, data.counts[id] ?? 0])].map(([id, label, count]) => (
            <button key={label} type="button" aria-pressed={filters.status === id} onClick={() => change({ status: id })}><span>{label}</span><strong>{count}</strong></button>
          ))}
        </div>
      )}
      <section className="a-card">
        <div className="a-filters">
          <Field label="Search" type="search" placeholder="Name, email, phone or product" value={search} onChange={(e) => { setSearch(e.target.value); if (page > 1) change({}) }} />
          <Select label="Source" value={filters.source} onChange={(e) => change({ source: e.target.value })} options={[['', 'All sources'], ...(data?.sources ?? []).map((s) => [s, s])]} />
          <Select label="Form" value={filters.form} onChange={(e) => change({ form: e.target.value })} options={[['', 'All forms'], ...FORMS.map((f) => [f.id, f.name])]} />
          <Select label="Period" value={filters.days} onChange={(e) => change({ days: e.target.value })} options={[['', 'All time'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days']]} />
        </div>
        {chosen.length > 0 && (
          <div className="a-chosen"><span>{chosen.length} chosen</span>
            <DeleteButton what={`${chosen.length} leads`} onDelete={async () => { await api('POST', 'leads/delete', { ids: chosen }); setChosen([]); reload() }} />
            <button type="button" className="a-link" onClick={() => setChosen([])}>Clear</button></div>
        )}
        {!data || error ? <div className="a-card-body"><Loading error={error} reload={reload} /></div> : !data.items.length ? (
          <Empty icon={Inbox} title={filtered ? 'No leads match' : 'No leads yet'}>{filtered ? 'Try a wider search or another stage.' : 'They arrive when someone sends a form on the website.'}</Empty>
        ) : (
          <div className={`a-scroll${fresh ? '' : ' is-loading'}`}>
            <table className="a-table">
              <thead><tr>
                <th><input type="checkbox" aria-label="Choose every lead on this page" checked={chosen.length === data.items.length} onChange={(e) => setChosen(e.target.checked ? data.items.map((l) => l.id) : [])} /></th>
                {['Lead', 'Interested in', 'Source', 'Form', 'Stage', 'Submitted'].map((h) => <th key={h} scope="col">{h}</th>)}
              </tr></thead>
              <tbody>
                {data.items.map((l) => (
                  <tr key={l.id} className={l.seen ? undefined : 'is-new'} onClick={(e) => !e.target.closest('input, button, a') && change({ open: String(l.id), page: page > 1 ? String(page) : '' })}>
                    <td><input type="checkbox" aria-label={`Choose ${l.name}`} checked={chosen.includes(l.id)} onChange={(e) => tick(l.id, e.target.checked)} /></td>
                    <td><button type="button" className="a-strong" onClick={() => change({ open: String(l.id), page: page > 1 ? String(page) : '' })}>{l.name}</button>{!l.seen && <em className="a-dot" aria-label="Not opened yet" />}<small>{l.phone || l.email}</small></td>
                    <td>{l.product || 'General'}</td><td>{l.source || 'Not known'}</td><td>{formName(l.form)}</td><td><Stage value={l.status} /></td><td>{when(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.total > 25 && (
          <div className="a-pager"><span>{(page - 1) * 25 + 1} to {Math.min(page * 25, data.total)} of {data.total}</span>
            <button type="button" className="button is-outline is-small" disabled={page === 1} onClick={() => change({ page: String(page - 1) })}>Previous</button>
            <button type="button" className="button is-outline is-small" disabled={page * 25 >= data.total} onClick={() => change({ page: String(page + 1) })}>Next</button></div>
        )}
      </section>
      {open && <Lead key={open.id} lead={open} onSeen={onSeen} onChanged={reload} onClose={() => change({ open: '', page: page > 1 ? String(page) : '' })} />}
    </>
  )
}

function Lead({ lead, onSeen, onChanged, onClose }) {
  const form = useForm({ status: lead.status, notes: lead.notes })
  useEffect(() => { // opening a new lead marks it as seen
    if (!lead.seen) api('PUT', `leads/${lead.id}`, { seen: true }).then(() => { onSeen(); onChanged() }, () => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = async (event) => {
    event.preventDefault()
    if (await form.save(async (values) => { await api('PUT', `leads/${lead.id}`, values) })) onChanged()
  }
  const facts = [['Product', lead.product], ['Form', formName(lead.form)], ['Submitted', when(lead.createdAt)], ['Source', lead.source], ['Found us through', lead.heard], ['Campaign', lead.campaign], ['First page', lead.landing]]
  return (
    <Dialog title={lead.name} onClose={onClose} side>
      <div className="a-reply">
        {lead.phone && <a className="button" href={chat(lead)} target="_blank" rel="noreferrer"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>}
        {lead.phone && <a className="button is-outline" href={call(lead.phone)}><Phone size={17} aria-hidden="true" />{lead.phone}</a>}
        {lead.email && <a className="button is-outline" href={mail(lead)}><Mail size={17} aria-hidden="true" />{lead.email}</a>}
      </div>
      {lead.message && <blockquote className="a-message">{lead.message}</blockquote>}
      <dl className="a-facts">{facts.filter(([, v]) => v).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <form className="a-stack" onSubmit={submit}>
        <Select label="Stage" value={form.values.status} onChange={(e) => form.set({ status: e.target.value })} options={STATUSES} />
        <Field label="Notes" hint="Only your team sees these." as="textarea" rows={4} maxLength={4000} path="notes" form={form} value={form.values.notes} onChange={(e) => form.set({ notes: e.target.value })} />
        <SaveBar form={form} label="Save lead">
          <DeleteButton what={`the lead from ${lead.name}`} onDelete={async () => { await api('POST', 'leads/delete', { ids: [lead.id] }); form.release(); onClose(); onChanged() }} />
        </SaveBar>
      </form>
    </Dialog>
  )
}
