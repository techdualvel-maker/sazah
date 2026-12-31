import { useEffect, useState } from 'react'
import { Box, Image, Palette, Plus, Shirt, Type } from 'lucide-react'
import { faceOf, loadFace } from '../content/faces.js'
import { FACES, LABELS, settings } from '../content/settings.js'
import logo from '../../demo/src/img/logo.webp'
import artwork from '../../demo/src/img/logo-artwork.webp'
import { Card, ColourIn, DeleteButton, Group, Heading, In, Mover, PhotoIn, RangeIn, SaveBar, Select, Switch, Tabs, moved, useLoad, useSections } from './parts.jsx'

const COLOURS = [
  ['background', 'Background', 'Behind most of the website.'],
  ['text', 'Words', 'On the dark parts.'],
  ['accent', 'Gold', 'Small headings, lines and links under the pointer.'],
  ['band', 'Light sections and buttons', 'The background of light sections, and the main buttons.'],
  ['ink', 'Words on light', 'On the light sections and buttons.'],
  ['panel', 'Phone menu', 'Behind the menu on phones.'],
  ['glow', 'Glow', 'The light in the middle of a “Glow” section, such as the closing band.'],
]
const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }

/** A name for the server to remember a colour by. It stays the same when the colour is renamed. */
const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export default function Design() {
  const form = useSections('look', 'colours', 'labels')
  const [tab, setTab] = useState('style')
  const tabs = [
    { id: 'style', name: 'Colours & fonts', icon: Palette, at: ['look.background', 'look.panel', 'look.glow', 'look.text', 'look.accent', 'look.band', 'look.ink', 'look.head', 'look.body'] },
    { id: 'logo', name: 'Logo', icon: Image, at: ['look.logo', 'look.artwork'] },
    { id: 'ring', name: '3D & ring', icon: Box, at: ['look.ring', 'look.stones', 'look.shine', 'look.light', 'look.size', 'look.turning'] },
    { id: 'colours', name: 'Product colours', icon: Shirt, at: ['colours.'] },
    { id: 'words', name: 'Small words', icon: Type, at: ['labels.'] },
  ]
  return (
    <form onSubmit={form.submit} noValidate>
      <Heading eyebrow="The look of the website" title="Design" text="Colours, fonts, the logo, the 3D ring, the colours your products come in, and the small words around the website." />
      <Tabs bar label="Parts of the design" tabs={tabs} value={tab} onChange={setTab} form={form} />
      {tab === 'style' && <Style form={form} />}
      {tab === 'logo' && <LogoTab form={form} />}
      {tab === 'ring' && <Ring form={form} />}
      {tab === 'colours' && <Colours form={form} />}
      {tab === 'words' && <WordsTab form={form} />}
      <SaveBar form={form}>
        {['style', 'logo', 'ring'].includes(tab) && JSON.stringify(form.get('look')) !== JSON.stringify(settings.look)
          && <button type="button" className="a-link is-quiet" onClick={() => form.put('look', settings.look)}>Put back the original look</button>}
      </SaveBar>
    </form>
  )
}

function Style({ form }) {
  const look = form.get('look')
  useEffect(() => { loadFace(look.headings); loadFace(look.body) }, [look.headings, look.body])
  const weak = [['text', 'background'], ['accent', 'background'], ['ink', 'band']].filter(([a, b]) => contrast(look[a], look[b]) < 4.5)
  const name = (key) => COLOURS.find(([k]) => k === key)[1]
  const title = { fontFamily: `${faceOf(look.headings)}, serif`, fontSize: `${2.6 * (look.headingSize / 100)}rem` }
  const body = { fontFamily: `${faceOf(look.body)}, sans-serif`, fontSize: `${1.0625 * (look.textSize / 100)}rem` }
  return (
    <div className="a-two is-wide-first">
      <div className="a-grid">
        <Card title="Website colours">
          <div className="a-colours">
            {COLOURS.map(([key, label, hint]) => <ColourIn key={key} form={form} path={`look.${key}`} label={label} hint={hint} original={settings.look[key]} />)}
          </div>
          {weak.map(([a, b]) => <p key={a} className="a-alert is-warn">“{name(a)}” is hard to read on “{name(b)}”. Choose colours that are further apart.</p>)}
        </Card>
        <Card title="Fonts and sizes">
          <div className="a-stack">
            <div className="a-pair">
              <Select label="Headings" value={look.headings} onChange={(e) => form.put('look.headings', e.target.value)} options={FACES} />
              <Select label="Reading text" value={look.body} onChange={(e) => form.put('look.body', e.target.value)} options={FACES} />
            </div>
            <div className="a-pair">
              <RangeIn form={form} path="look.headingSize" label="Heading size" min={70} max={120} />
              <RangeIn form={form} path="look.textSize" label="Text size" min={90} max={120} />
            </div>
          </div>
        </Card>
      </div>
      <Card title="Preview" text="A small sample. Save, then open the website to see the whole." className="is-sticky" flush>
        <div className="a-look" style={{ background: look.background, color: look.text, ...body }}>
          <p style={{ color: look.accent }}>Hijabs</p><p style={title}>Malaysian Chiffon</p><p>Soft, flowing and light.</p>
          <span style={{ background: look.band, color: look.ink }}>Explore Collection</span>
        </div>
        <div className="a-look" style={{ background: look.band, color: look.ink, ...body }}><p style={title}>A Style That Feels Like You</p><p>Words on a light section.</p></div>
      </Card>
    </div>
  )
}

function LogoTab({ form }) {
  return (
    <div className="a-columns">
      <Card title="Logo" text="Shown in the header, the footer and the closing band, always whole and never cut.">
        <div className="a-stack">
          <PhotoIn form={form} path="look.logo" label="Logo" fallback={logo} uploadsOnly blank="Use the official gold logo" hint="Use a PNG with a transparent background, cropped close to the logo." />
          <RangeIn form={form} path="look.logoSize" label="Size in the header and footer" min={60} max={150} />
        </div>
      </Card>
      <Card title="Picture on the About page" text="The wide picture under the opening words.">
        <PhotoIn form={form} path="look.artwork" label="Picture" fallback={artwork} uploadsOnly blank="Use the logo on silk" hint="A wide picture, at least 1600 px across. It is shown whole." />
      </Card>
    </div>
  )
}

function Ring({ form }) {
  return (
    <div className="a-columns">
      <Card title="Ring and metal">
        <div className="a-stack">
          <ColourIn form={form} path="look.ring" label="Metal of the ring" hint="Jewellery takes its own finish, under Product colours." original={settings.look.ring} />
          <ColourIn form={form} path="look.stones" label="Stones" hint="White is a clear stone." original={settings.look.stones} />
          <RangeIn form={form} path="look.shine" label="Shine of the metal" min={0} max={200} hint="Lower is more matte, higher is more polished." />
        </div>
      </Card>
      <Card title="Light and movement">
        <div className="a-stack">
          <RangeIn form={form} path="look.light" label="Brightness" min={60} max={140} />
          <RangeIn form={form} path="look.size" label="Size of the pieces" min={60} max={125} hint="Smaller stands further away." />
          <Switch form={form} path="look.turning" label="Turn slowly by itself" hint="Visitors can always turn a piece with the mouse or a finger." />
        </div>
      </Card>
      <p className="a-hint">Which 3D piece each product shows, and the wall behind it, are chosen in Product Management, on the product itself.</p>
    </div>
  )
}

function Colours({ form }) {
  const products = useLoad('products').data ?? []
  return (
    <div className="a-grid">
      <Swatches form={form} path="colours.cloths" max={40} title="Hijab colours" add="Add colour" products={products} walls
        text="Every hijab offers these. To offer only some of them on one hijab, or choose the one it opens in, edit that product." />
      <Swatches form={form} path="colours.metals" max={12} title="Jewellery and accessory finishes" add="Add finish" products={products}
        text="The first one is the finish each piece opens in, unless the product says otherwise." />
    </div>
  )
}

function Swatches({ form, path, max, title, text, add, walls, products }) {
  const items = form.get(path)
  const set = (next) => form.put(path, next)
  const usedBy = (id) => products.filter((p) => p.look?.start === id || p.look?.colours?.includes(id)).length
  const more = () => set([...items, { id: newId(), name: '', color: '#c9a48e', ...(walls && { glow: '', edge: '' }) }])
  return (
    <section className="a-card" aria-label={title}>
      <header><div><h2>{title} ({items.length})</h2><p>{text}</p></div><button type="button" className="button is-small" disabled={items.length >= max} onClick={more}><Plus size={16} aria-hidden="true" />{add}</button></header>
      <ul className="a-rows">
        {items.map((c, i) => (
          <li key={c.id}>
            <div className="a-source">
              <Group path={`${path}.${i}`} form={form} start={!c.name} title={<><i className="a-dot" style={{ background: c.color }} aria-hidden="true" />{c.name || 'New colour'}</>}
                note={usedBy(c.id) ? <span className="a-tags"><em className="a-tag is-soft">Chosen on {usedBy(c.id)} {usedBy(c.id) === 1 ? 'product' : 'products'}</em></span> : null}>
                <div className="a-stack">
                  <div className="a-pair">
                    <In form={form} path={`${path}.${i}.name`} label="Name" maxLength={40} autoFocus={!c.name} />
                    <ColourIn form={form} path={`${path}.${i}.color`} label="Colour" />
                  </div>
                  {walls && (
                    <ColourIn form={form} path={`${path}.${i}.glow`} label="Wall behind it" blank="Choose for me" hint="Darker walls keep the hijab in front."
                      onChange={(glow) => form.put(`${path}.${i}`, (now) => ({ ...now, glow, edge: '' }))} />
                  )}
                  {items.length > 1 && <DeleteButton what={c.name || 'this colour'} label="Remove" onDelete={() => set(items.filter((_, n) => n !== i))} />}
                </div>
              </Group>
              <Mover name={c.name || 'colour'} index={i} count={items.length} onMove={(from, to) => set(moved(items, from, to))} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function WordsTab({ form }) {
  const groups = [...new Set(LABELS.map(([, , , group]) => group))]
  return (
    <div className="a-columns">
      {groups.map((group) => (
        <Card key={group} title={group}>
          <div className="a-stack">
            {LABELS.filter((l) => l[3] === group).map(([key, original, name, , long]) => (
              <In key={key} form={form} path={`labels.${key}`} label={name} placeholder={original} maxLength={long ? 300 : 80}
                {...(long ? { as: 'textarea', rows: 2, hint: 'Leave blank to show nothing.' } : {})} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}
