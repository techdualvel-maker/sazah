import { useState } from 'react'
import { Link } from 'react-router'
import { FIELDS, FORMS, formOf } from '../content/settings.js'
import { Card, Heading, In, SaveBar, Switch, Toggle, when, useLoad, useSections } from './parts.jsx'

export default function Forms() {
  const form = useSections('forms')
  const counts = useLoad('leads/counts').data
  const [id, setId] = useState(FORMS[0].id)
  const { name, where } = FORMS.find((f) => f.id === id)
  const path = `forms.items.${id}`
  const now = formOf(form.values.forms, id)
  const asked = FIELDS.filter((f) => !f.only || f.only === id)
  const count = (x) => counts?.forms.find((c) => c.name === x)
  const usual = id === 'enquiry' ? (now.whatsapp ? 'Send on WhatsApp' : 'Send Enquiry') : 'Send Message'

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Lead capture" title="Forms" text="What each form on the website asks, what it says afterwards, and how many leads it has brought in." />
      <div className="a-stages is-forms" role="group" aria-label="Form">
        {FORMS.map((f) => (
          <button key={f.id} type="button" aria-pressed={f.id === id} onClick={() => setId(f.id)}>
            <b>{f.name}</b><span>{f.where}</span><strong>{count(f.id)?.total ?? 0}</strong><span>{count(f.id)?.recent ?? 0} in the last 30 days</span>
          </button>
        ))}
      </div>
      <div className="a-two is-wide-first">
        <div className="a-grid">
          <Card title={`${name}: questions`} text="Rename a question, change its hint, and choose which are shown and which must be answered." action={<Link className="a-link" to={`/admin/leads?form=${id}`}>View leads</Link>} flush>
            <ul className="a-rows">
              {asked.map((f) => {
                const field = now.fields[f.key]
                const at = `${path}.fields.${f.key}`
                const others = ['phone', 'email'].includes(f.key) && field.required && !now.fields[f.key === 'phone' ? 'email' : 'phone'].required
                const locked = f.locked || others
                return (
                  <li key={f.key} className={`a-question${field.show ? '' : ' is-off'}`}>
                    <In form={form} path={`${at}.label`} label={`${f.title}: question`} maxLength={80} />
                    <In form={form} path={`${at}.placeholder`} label={f.kind === 'select' ? 'First choice' : 'Hint inside the box'} maxLength={120} hint={f.options && `Choices come from ${f.options}.`} />
                    <div>
                      <Toggle small label="Show" checked={field.show} disabled={locked} onChange={(on) => form.put(at, (v) => ({ ...v, show: on, required: on && v.required }))} />
                      <Toggle small label="Must answer" checked={field.required} disabled={locked || !field.show} onChange={(on) => form.put(`${at}.required`, on)} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>
          <p className="a-hint">A name, and at least one of phone or email, are always asked, so you can reply.</p>
          <Card title={`${name}: button and thank-you`}>
            <div className="a-stack">
              {id === 'enquiry' && <Switch form={form} path={`${path}.whatsapp`} label="Continue in WhatsApp" hint="Opens WhatsApp with the product name and answers typed in. A copy is always kept under Leads." />}
              {id === 'enquiry' && <In form={form} path={`${path}.intro`} label="Line under the product’s name" maxLength={200} />}
              <In form={form} path={`${path}.button`} label="Button" placeholder={usual} maxLength={60} hint="Leave blank to keep the one shown." />
              <In form={form} path={`${path}.doneTitle`} label="Thank-you heading" placeholder={form.get('forms.doneTitle')} maxLength={120} hint={id === 'enquiry' && now.whatsapp ? 'Used only when the enquiry does not continue in WhatsApp.' : 'Leave blank to use the shared one below.'} />
              <In form={form} path={`${path}.doneText`} label="Thank-you message" placeholder={form.get('forms.doneText')} as="textarea" rows={2} maxLength={400} />
            </div>
          </Card>
          <Card title="Shared by both forms">
            <div className="a-stack">
              <In form={form} path="forms.notify" label="Email new leads to" type="email" placeholder="name@example.com" hint="Leave blank to read them only here. The first few may land in spam; mark one as “not spam”." />
              <In form={form} path="forms.doneTitle" label="Thank-you heading" maxLength={120} />
              <In form={form} path="forms.doneText" label="Thank-you message" as="textarea" rows={2} maxLength={400} />
              <In form={form} path="forms.consent" label="Privacy line above the button" as="textarea" rows={2} maxLength={400} placeholder="We use your details only to answer your enquiry." hint="Leave blank to show nothing." />
            </div>
          </Card>
        </div>
        <Card title="Preview" text={where} className="is-sticky">
          <div className="a-sample" inert>
            {asked.filter((f) => now.fields[f.key].show).map((f) => {
              const { label, placeholder, required } = now.fields[f.key]
              const Tag = f.kind === 'textarea' ? 'textarea' : f.kind === 'select' ? 'select' : 'input'
              return <label key={f.key}>{label}{!required && ' (optional)'}<Tag {...(Tag === 'select' ? {} : { placeholder, readOnly: true, rows: Tag === 'textarea' ? 4 : undefined })}>{Tag === 'select' ? <option>{placeholder || 'Select an option'}</option> : undefined}</Tag></label>
            })}
            {form.get('forms.consent') && <p>{form.get('forms.consent')}</p>}
            <span className="button">{now.button || usual}</span>
          </div>
          {count(id)?.last && <p className="a-hint">Last lead: {when(count(id).last)}</p>}
        </Card>
      </div>
      <SaveBar form={form} />
    </form>
  )
}
