import { useState } from 'react'
import { Construction, DatabaseBackup, Download, KeyRound, MessageCircle, Phone, Settings as Gear } from 'lucide-react'
import { Link } from 'react-router'
import { api } from './api.js'
import { Password, Team } from './Account.jsx'
import { Card, DeleteButton, Heading, In, PhotoIn, SaveBar, Switch, Tabs, download, useSections } from './parts.jsx'

const SOCIAL_HINTS = { Instagram: 'https://instagram.com/yourpage', Facebook: 'https://facebook.com/yourpage', WhatsApp: 'https://wa.me/91XXXXXXXXXX' }

export default function Settings({ user }) {
  const form = useSections('settings', 'contact')
  const [tab, setTab] = useState('general')
  const tabs = [
    { id: 'general', name: 'General', icon: Gear, at: ['settings.siteName', 'settings.tagline', 'settings.favicon'] },
    { id: 'contact', name: 'Contact & social', icon: Phone, at: ['contact.'] },
    { id: 'widgets', name: 'Widgets', icon: MessageCircle, at: ['settings.chat'] },
    { id: 'maintenance', name: 'Maintenance', icon: Construction, at: ['settings.maintenance'] },
    { id: 'team', name: 'Team & password', icon: KeyRound },
    { id: 'backup', name: 'Backup', icon: DatabaseBackup },
  ]
  const editing = !['team', 'backup'].includes(tab)
  const social = form.get('contact.social')

  return (
    <>
      <Heading eyebrow="Configuration" title="Website settings" text="Your brand, contact details, the WhatsApp button, maintenance mode, the team and backups. Forms and lead sources have their own screens." />
      <Tabs bar label="Settings sections" tabs={tabs} value={tab} onChange={setTab} form={form} />

      {editing && (
        <form onSubmit={form.submit} noValidate>
          {tab === 'general' && (
            <div className="a-columns">
              <Card title="Identity">
                <div className="a-stack">
                  <In form={form} path="settings.siteName" label="Site name" maxLength={60} hint="Used in page titles, link previews and the logo’s description." />
                  <In form={form} path="settings.tagline" label="Tagline" maxLength={120} />
                </div>
              </Card>
              <Card title="Browser icon">
                <div className="a-stack">
                  <p className="a-hint">The logo is under <Link className="a-link" to="/admin/design">Design</Link>.</p>
                  <PhotoIn form={form} path="settings.favicon" label="Browser tab icon (favicon)" fallback="/favicon.png" uploadsOnly blank="Use the official icon" hint="A square picture, at least 192 × 192 px." />
                </div>
              </Card>
            </div>
          )}

          {tab === 'contact' && (
            <div className="a-columns">
              <Card title="Contact details" text="Shown on the Contact page and in the footer. Anything left blank is not shown.">
                <div className="a-stack">
                  <div className="a-pair">
                    <In form={form} path="contact.email" label="Email" type="email" />
                    <In form={form} path="contact.phone" label="Phone" type="tel" hint="WhatsApp uses this number when no WhatsApp link is saved." />
                  </div>
                  <In form={form} path="contact.address" label="Address" as="textarea" rows={3} maxLength={300} />
                  <In form={form} path="contact.hours" label="Opening hours" placeholder="Mon to Sat, 10 am to 7 pm" />
                  <In form={form} path="contact.map" label="Google Maps link" placeholder="https://maps.app.goo.gl/…" />
                </div>
              </Card>
              <Card title="Social media" text="Each icon appears once its address is saved.">
                <div className="a-stack">
                  {social.map((s, i) => (i < 3
                    ? <In key={i} form={form} path={`contact.social.${i}.url`} label={s.label} placeholder={SOCIAL_HINTS[s.label] ?? 'https://'} />
                    : (
                      <div className="a-detail" key={i}>
                        <In form={form} path={`contact.social.${i}.label`} label="Name" placeholder="YouTube" maxLength={40} />
                        <In form={form} path={`contact.social.${i}.url`} label="Address" placeholder="https://" />
                        <DeleteButton what={s.label || 'this link'} label="Remove" onDelete={() => form.put('contact.social', social.filter((_, n) => n !== i))} />
                      </div>
                    )))}
                  {social.length < 10 && <button type="button" className="a-link" onClick={() => form.put('contact.social', [...social, { label: '', url: '' }])}>Add another</button>}
                </div>
              </Card>
            </div>
          )}

          {tab === 'widgets' && (
            <Card title="WhatsApp chat button" text="The round button in the corner of every page.">
              <div className="a-stack">
                <Switch form={form} path="settings.chat.show" label="Show the WhatsApp button" />
                <In form={form} path="settings.chat.message" label="Greeting typed in for them" as="textarea" rows={2} maxLength={300} />
                <In form={form} path="settings.chat.product" label="Greeting on a product page" maxLength={200} hint="The product’s name is added at the end." />
                <p className="a-hint">Chats open with the WhatsApp link under Contact & social, or else the phone number there.</p>
              </div>
            </Card>
          )}

          {tab === 'maintenance' && (
            <Card title="Maintenance mode" text="Shows a short notice instead of the website. You, signed in here, still see the full site.">
              <div className="a-stack">
                <Switch form={form} path="settings.maintenance.on" label="Close the website for now" hint="Search engines are told to come back later, so listings are kept." />
                {form.get('settings.maintenance.on') && <p className="a-alert is-warn">Once saved, visitors see only the notice below.</p>}
                <In form={form} path="settings.maintenance.title" label="Heading" maxLength={120} />
                <In form={form} path="settings.maintenance.text" label="Message" as="textarea" rows={3} maxLength={600} />
              </div>
            </Card>
          )}
          <SaveBar form={form} />
        </form>
      )}

      {tab === 'team' && (
        <div className="a-columns">
          <Password />
          {user.role === 'owner' ? <Team me={user} /> : <Card title="The team"><p>Only an owner can add or remove people.</p></Card>}
        </div>
      )}

      {tab === 'backup' && <Backup owner={user.role === 'owner'} />}
    </>
  )
}

function Backup({ owner }) {
  const [state, setState] = useState({})
  const save = async () => {
    setState({ busy: true })
    try {
      const data = await api('GET', 'backup')
      download(`sazah-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json')
      setState({ done: true })
    } catch (error) { setState({ error: error.message }) }
  }
  return (
    <Card title="Download a backup" text="Everything saved here in one file: wording, settings, products, pages, leads and the list of pictures. Passwords are never included.">
      <div className="a-stack">
        {owner ? (
          <>
            <div><button type="button" className="button" onClick={save} disabled={state.busy}><Download size={17} aria-hidden="true" />{state.busy ? 'Preparing…' : 'Download backup'}</button></div>
            {state.done && <p className="a-hint" role="status">Downloaded. Keep it somewhere safe.</p>}
            {state.error && <p className="a-alert" role="alert">{state.error}</p>}
            <p className="a-hint">The picture files themselves stay in the sazah-uploads folder on the host; copy that folder too for a complete backup. Hostinger also keeps daily backups under Files, Backups.</p>
          </>
        ) : <p>Only an owner can download a backup.</p>}
      </div>
    </Card>
  )
}
