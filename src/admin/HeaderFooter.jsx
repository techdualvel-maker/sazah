import { useState } from 'react'
import { Menu as MenuIcon, PanelBottom, PanelTop, Plus } from 'lucide-react'
import { Card, DeleteButton, Group, Heading, In, LinkIn, Mover, SITE_PAGES, SaveBar, Select, Switch, Tabs, moved, useLoad, useSections } from './parts.jsx'

/** Link suggestions: the main pages, then published support pages and products. */
function usePages() {
  const pages = useLoad('pages').data ?? []
  const products = useLoad('products').data ?? []
  return [
    ...SITE_PAGES,
    ...pages.filter((p) => p.published).map((p) => [`/support/${p.slug}`, p.title]),
    ...products.filter((p) => p.published).map((p) => [`/products/${p.slug}`, p.name]),
  ]
}

function LinkList({ form, pages, path, max, empty, add, children }) {
  const items = form.get(path)
  const set = (next) => form.put(path, next)
  return (
    <section className="a-card" aria-label={add}>
      <header>
        <div><h2>{children}</h2><p>{items.length} of {max} at most. The order here is the order on the website.</p></div>
        <button type="button" className="button is-small" disabled={items.length >= max} onClick={() => set([...items, path.endsWith('menu') ? { label: '', to: '', show: true } : { label: '', to: '' }])}><Plus size={16} aria-hidden="true" />{add}</button>
      </header>
      {items.length ? (
        <ul className="a-rows">
          {items.map((item, i) => <li key={i}><LinkRow form={form} pages={pages} path={path} items={items} set={set} i={i} /></li>)}
        </ul>
      ) : <p className="a-none">{empty}</p>}
    </section>
  )
}

function LinkRow({ form, pages, path, items, set, i }) {
  const item = items[i]
  const at = `${path}.${i}`
  return (
    <div className="a-source">
      <Group path={at} form={form} start={!item.label} title={<>{item.label || 'New link'}<small>{item.to}</small></>}
        note={'show' in item && !item.show ? <span className="a-tags"><em className="a-tag is-soft">Hidden</em></span> : null}>
        <div className="a-stack">
          <div className="a-pair">
            <In form={form} path={`${at}.label`} label="Label" maxLength={60} />
            <LinkIn form={form} path={`${at}.to`} label="Goes to" pages={pages} hint="Choose one of your pages, or paste a full address starting with https://" />
          </div>
          {'show' in item && <Switch form={form} path={`${at}.show`} label="Show in the menu" />}
          <DeleteButton what={item.label || 'this link'} label="Remove" onDelete={() => set(items.filter((_, n) => n !== i))} />
        </div>
      </Group>
      <Mover name={item.label || 'link'} index={i} count={items.length} onMove={(from, to) => set(moved(items, from, to))} />
    </div>
  )
}

export default function HeaderFooter() {
  const form = useSections('header', 'footer')
  const pages = usePages()
  const [tab, setTab] = useState('header')
  const tabs = [
    { id: 'header', name: 'Header', icon: PanelTop, at: ['header.announcement', 'header.sticky', 'header.button'] },
    { id: 'menu', name: 'Menu', icon: MenuIcon, at: ['header.menu'] },
    { id: 'footer', name: 'Footer', icon: PanelBottom, at: ['footer.'] },
  ]
  const action = form.get('header.button.action')

  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="Site layout" title="Header, menu & footer" text="The announcement bar, the header button, the menu, and the links and details at the foot of every page." />
      <Tabs bar label="Parts of the page" tabs={tabs} value={tab} onChange={setTab} form={form} />

      {tab === 'header' && (
        <div className="a-columns">
          <Card title="Announcement bar" text="A thin bar above the header, for offers or news.">
            <div className="a-stack">
              <Switch form={form} path="header.announcement.show" label="Show the announcement bar" />
              <In form={form} path="header.announcement.text" label="Message" placeholder="New Eid collection now in" maxLength={160} />
              <div className="a-pair">
                <In form={form} path="header.announcement.label" label="Link label" placeholder="See it" maxLength={40} />
                <LinkIn form={form} path="header.announcement.to" label="Link goes to" pages={pages} />
              </div>
            </div>
          </Card>
          <div className="a-grid">
            <Card title="Header behaviour">
              <Switch form={form} path="header.sticky" label="Sticky header" hint="Stays at the top of the screen and slims down while scrolling." />
            </Card>
            <Card title="Header button" text="A button beside the menu, such as “Enquire Now”.">
              <div className="a-stack">
                <Switch form={form} path="header.button.show" label="Show the button" />
                <div className="a-pair">
                  <In form={form} path="header.button.label" label="Label" maxLength={40} />
                  <Select label="When pressed" value={action} onChange={(e) => form.put('header.button.action', e.target.value)} options={[['link', 'Open a page'], ['whatsapp', 'Start a WhatsApp chat']]} />
                </div>
                {action === 'link'
                  ? <LinkIn form={form} path="header.button.to" label="Page" pages={pages} />
                  : <p className="a-hint">Opens WhatsApp with the greeting set in Settings, Widgets.</p>}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <LinkList form={form} pages={pages} path="header.menu" max={8} add="Add menu item" empty="The menu is empty. Add at least Home and Products.">Menu</LinkList>
      )}

      {tab === 'footer' && (
        <div className="a-two is-wide-first">
          <LinkList form={form} pages={pages} path="footer.links" max={12} add="Add link" empty="No extra links. The menu, support pages and contact details are added by the switches beside.">Extra footer links</LinkList>
          <Card title="What the footer shows">
            <div className="a-stack">
              <Switch form={form} path="footer.showMenu" label="The menu" />
              <Switch form={form} path="footer.showSupport" label="Support pages" hint="Published ones, such as FAQ and Shipping." />
              <Switch form={form} path="footer.showContact" label="Contact details" hint="Change them in Settings, Contact & social." />
              <Switch form={form} path="footer.showSocial" label="Social media icons" />
              <In form={form} path="footer.note" label="Line at the very bottom" maxLength={160} hint="Shown after © year and the site name." />
            </div>
          </Card>
        </div>
      )}

      <SaveBar form={form} />
    </form>
  )
}
