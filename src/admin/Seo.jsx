import { useState } from 'react'
import { BarChart3, Building2, ExternalLink, FileCode2, Globe, Plus, Search, Split } from 'lucide-react'
import { Card, DeleteButton, Heading, In, PhotoIn, SITE_PAGES, SaveBar, Switch, Tabs, useSections } from './parts.jsx'

const host = location.host
const PAGES = [
  ['home', 'Home', '/'],
  ['about', 'About', '/about'],
  ['products', 'Products', '/products'],
  ['contactPage', 'Contact', '/contact'],
  ['supportPage', 'Support', '/support'],
]

function Serp({ title, text, path = '/' }) {
  return (
    <div className="a-serp" aria-label="How it may look on Google">
      <small>{host}{path === '/' ? '' : ` › ${path.slice(1)}`}</small>
      <strong>{title || 'Page title'}</strong>
      <p>{text || 'Google writes its own description when this is blank.'}</p>
    </div>
  )
}

export default function Seo() {
  const form = useSections('seo', 'home', 'about', 'products', 'contactPage', 'supportPage')
  const [tab, setTab] = useState('general')
  const tabs = [
    { id: 'general', name: 'General', icon: Globe, at: ['seo.index', 'seo.image'] },
    { id: 'pages', name: 'Pages', icon: Search, at: PAGES.map(([name]) => `${name}.`) },
    { id: 'analytics', name: 'Analytics & verification', icon: BarChart3, at: ['seo.ga', 'seo.pixel', 'seo.google', 'seo.bing', 'seo.meta'] },
    { id: 'business', name: 'Business info', icon: Building2, at: ['seo.business'] },
    { id: 'redirects', name: 'Redirects', icon: Split, at: ['seo.redirects'] },
    { id: 'sitemap', name: 'Sitemap & robots', icon: FileCode2, at: [] },
  ]
  const redirects = form.get('seo.redirects')

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Search engine optimisation" title="SEO" text="How your pages appear on Google and when shared on social media, plus analytics, business details and redirects." />
      <Tabs bar label="SEO sections" tabs={tabs} value={tab} onChange={setTab} form={form} />

      {tab === 'general' && (
        <div className="a-two is-wide-first">
          <Card title="Defaults" text="Used when sharing any page of the website.">
            <div className="a-stack">
              <PhotoIn form={form} path="seo.image" label="Social sharing picture" fallback="/share.jpg" uploadsOnly blank="Use the standard one"
                hint="Shown when a link to the website is shared on WhatsApp, Facebook or elsewhere. 1200 × 630 px works best." />
              <p className="a-hint">Each page’s own title and description are under the Pages tab. Products and support pages take theirs from their own editors.</p>
            </div>
          </Card>
          <div className="a-grid">
            <Card title="Search engine visibility">
              <Switch form={form} path="seo.index" label="Let search engines list this website" hint="Turn off only while the site is not ready. Visitors can still open it." />
              {!form.get('seo.index') && <p className="a-alert is-warn" style={{ marginTop: 16 }}>Search engines are asked not to list any page.</p>}
            </Card>
            <Card title="Google preview"><Serp title={form.get('home.pageTitle')} text={form.get('home.meta')} /></Card>
            <Card title="Social preview">
              <div className="a-share">
                <img src={form.get('seo.image') || '/share.jpg'} alt="" />
                <div><small>{host}</small><strong>{form.get('home.pageTitle')}</strong><p>{form.get('home.meta')}</p></div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'pages' && (
        <div className="a-grid">
          {PAGES.map(([name, label, path]) => (
            <Card key={name} title={label} text={path} action={<a className="a-link" href={path} target="_blank" rel="noreferrer">View<ExternalLink size={14} aria-hidden="true" /></a>}>
              <div className="a-two">
                <div className="a-stack">
                  <In form={form} path={`${name}.pageTitle`} label="Title" maxLength={120} count={60} />
                  <In form={form} path={`${name}.meta`} label="Description" as="textarea" rows={3} maxLength={300} count={155} />
                </div>
                <Serp title={form.get(`${name}.pageTitle`)} text={form.get(`${name}.meta`)} path={path} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="a-columns">
          <Card title="Analytics" text="Paste only the ID. The website adds the code itself, and never for signed-in administrators.">
            <div className="a-stack">
              <In form={form} path="seo.ga" label="Google Analytics measurement ID" placeholder="G-XXXXXXXXXX" maxLength={30} hint="Google Analytics, Admin, Data streams, your website." />
              <In form={form} path="seo.pixel" label="Meta Pixel ID" placeholder="123456789012345" maxLength={30} hint="Meta Events Manager, Data sources, your pixel." />
            </div>
          </Card>
          <Card title="Verification" text="Proves to each service that you own the website. Paste the code from inside content=&quot;…&quot;.">
            <div className="a-stack">
              <In form={form} path="seo.google" label="Google Search Console" maxLength={100} placeholder="abc123…" hint="Search Console, Add property, URL prefix, HTML tag." />
              <In form={form} path="seo.bing" label="Bing Webmaster Tools" maxLength={100} />
              <In form={form} path="seo.meta" label="Meta domain verification" maxLength={100} hint="Meta Business settings, Brand safety, Domains." />
            </div>
          </Card>
        </div>
      )}

      {tab === 'business' && (
        <Card title="Business details" text="Given to Google in a format it reads, so it can show your name, phone and address correctly.">
          <div className="a-stack">
            <div className="a-pair">
              <In form={form} path="seo.business.name" label="Business name" maxLength={80} />
              <In form={form} path="seo.business.phone" label="Phone" type="tel" maxLength={30} />
            </div>
            <In form={form} path="seo.business.email" label="Email" type="email" />
            <In form={form} path="seo.business.street" label="Street address" maxLength={160} />
            <div className="a-trio">
              <In form={form} path="seo.business.city" label="City" maxLength={80} />
              <In form={form} path="seo.business.region" label="State" maxLength={80} />
              <In form={form} path="seo.business.postcode" label="PIN code" maxLength={20} />
            </div>
            <In form={form} path="seo.business.country" label="Country code" maxLength={2} hint="Two letters, such as IN." />
          </div>
        </Card>
      )}

      {tab === 'redirects' && (
        <Card title={`Redirects (${redirects.length})`} text="Send visitors and search engines from an old address to a new one, permanently."
          action={<button type="button" className="button is-small" disabled={redirects.length >= 200} onClick={() => form.put('seo.redirects', [...redirects, { from: '', to: '' }])}><Plus size={16} aria-hidden="true" />Add redirect</button>}>
          {redirects.length ? (
            <div className="a-stack">
              {redirects.map((r, i) => (
                <div className="a-detail" key={i}>
                  <In form={form} path={`seo.redirects.${i}.from`} label="Old address" placeholder="/old-page" />
                  <In form={form} path={`seo.redirects.${i}.to`} label="New address" placeholder="/products" list="seo-pages" />
                  <DeleteButton what={r.from || 'this redirect'} label="Remove" onDelete={() => form.put('seo.redirects', redirects.filter((_, n) => n !== i))} />
                </div>
              ))}
              <datalist id="seo-pages">{SITE_PAGES.map(([to, name]) => <option key={to} value={to}>{name}</option>)}</datalist>
            </div>
          ) : <p className="a-none">No redirects. Add one when a page’s address changes.</p>}
        </Card>
      )}

      {tab === 'sitemap' && (
        <div className="a-columns">
          <Card title="Sitemap" text="A list of every public page, for search engines. It updates by itself.">
            <div className="a-stack">
              <div className="a-link-box"><code>{location.origin}/sitemap.xml</code><a className="button is-small" href="/sitemap.xml" target="_blank" rel="noreferrer">Open</a></div>
              <p className="a-hint">Submit this address once in Google Search Console, under Sitemaps. It lists the main pages, every published product and every published support page. It needs <code>site_url</code> set in sazah-config.php.</p>
            </div>
          </Card>
          <Card title="robots.txt" text="Tells search engines what they may read.">
            <div className="a-stack">
              <div className="a-link-box"><code>{location.origin}/robots.txt</code><a className="button is-small" href="/robots.txt" target="_blank" rel="noreferrer">Open</a></div>
              <p className="a-hint">{form.get('seo.index') ? 'Search engines may read everything except the admin. Turn listing off under General.' : 'Search engines are asked to stay away from every page, because listing is off under General.'}</p>
            </div>
          </Card>
        </div>
      )}

      {tab !== 'sitemap' && <SaveBar form={form} />}
    </form>
  )
}
